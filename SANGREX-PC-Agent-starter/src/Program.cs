using System.Net;
using System.Net.NetworkInformation;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Hosting.WindowsServices;

namespace SangrexPcAgent;

internal static class Program
{
    public static void Main(string[] args) =>
        Host.CreateDefaultBuilder(args)
            .UseWindowsService(options => options.ServiceName = "SANGREX PC Agent")
            .ConfigureServices(services => services.AddHostedService<AgentWorker>())
            .Build()
            .Run();
}

internal sealed class AgentWorker : BackgroundService
{
    private const int Port = 47831;
    private static readonly string Token = LoadOrCreateToken();
    private static readonly string[] AllowedOrigins = ["https://nova-pc.sangrexpc.workers.dev"];

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GlobalMemoryStatusEx(ref MemoryStatusEx value);

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Auto)]
    private struct MemoryStatusEx
    {
        public uint Length;
        public uint MemoryLoad;
        public ulong TotalPhys;
        public ulong AvailablePhys;
        public ulong TotalPageFile;
        public ulong AvailablePageFile;
        public ulong TotalVirtual;
        public ulong AvailableVirtual;
        public ulong AvailableExtendedVirtual;
    }

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetSystemTimes(out FileTime idle, out FileTime kernel, out FileTime user);

    [StructLayout(LayoutKind.Sequential)]
    private struct FileTime { public uint Low; public uint High; }

    private static ulong ToUInt64(FileTime t) => ((ulong)t.High << 32) | t.Low;

    private static (ulong Idle, ulong Total) ReadCpuTimes()
    {
        GetSystemTimes(out var idle, out var kernel, out var user);
        return (ToUInt64(idle), ToUInt64(kernel) + ToUInt64(user));
    }

    private static string LoadOrCreateToken()
    {
        var directory = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),
            "SANGREX", "PC Agent");
        Directory.CreateDirectory(directory);
        var path = Path.Combine(directory, "agent.token");
        if (File.Exists(path))
        {
            var existing = File.ReadAllText(path).Trim();
            if (existing.Length >= 48) return existing;
        }

        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLowerInvariant();
        File.WriteAllText(path, token, Encoding.UTF8);
        try
        {
            File.SetAttributes(path, FileAttributes.Hidden);
        }
        catch { }
        return token;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var listener = new HttpListener();
        listener.Prefixes.Add($"http://127.0.0.1:{Port}/");
        listener.Start();

        while (!stoppingToken.IsCancellationRequested && listener.IsListening)
        {
            HttpListenerContext context;
            try { context = await listener.GetContextAsync().WaitAsync(stoppingToken); }
            catch (OperationCanceledException) { break; }
            catch (HttpListenerException) { break; }

            _ = Handle(context, stoppingToken);
        }

        listener.Close();
    }

    private static async Task Handle(HttpListenerContext context, CancellationToken cancellationToken)
    {
        try
        {
            var request = context.Request;
            var response = context.Response;
            response.Headers["Cache-Control"] = "no-store";
            response.Headers["X-Content-Type-Options"] = "nosniff";

            var origin = request.Headers["Origin"];
            if (!string.IsNullOrEmpty(origin))
            {
                if (!AllowedOrigins.Contains(origin, StringComparer.Ordinal))
                {
                    response.StatusCode = 403;
                    await Write(response, new { error = "Origin not allowed" });
                    return;
                }

                response.Headers["Access-Control-Allow-Origin"] = origin;
                response.Headers["Vary"] = "Origin";
                response.Headers["Access-Control-Allow-Headers"] = "Content-Type, X-SANGREX-Token";
                response.Headers["Access-Control-Allow-Methods"] = "GET, OPTIONS";
                if (request.Headers["Access-Control-Request-Private-Network"] == "true")
                    response.Headers["Access-Control-Allow-Private-Network"] = "true";
            }

            if (request.HttpMethod == "OPTIONS")
            {
                response.StatusCode = 204;
                response.Close();
                return;
            }

            if (request.RemoteEndPoint?.Address is null ||
                !IPAddress.IsLoopback(request.RemoteEndPoint.Address))
            {
                response.StatusCode = 403;
                await Write(response, new { error = "Local connections only" });
                return;
            }

            if (request.HttpMethod != "GET")
            {
                response.StatusCode = 405;
                await Write(response, new { error = "Method not allowed" });
                return;
            }

            if (request.Url?.AbsolutePath == "/api/pair")
            {
                await Write(response, new { token = Token, paired = true, scope = "this-pc-only" });
                return;
            }

            var supplied = Encoding.UTF8.GetBytes(request.Headers["X-SANGREX-Token"] ?? "");
            var expected = Encoding.UTF8.GetBytes(Token);
            if (!CryptographicOperations.FixedTimeEquals(supplied, expected))
            {
                response.StatusCode = 401;
                await Write(response, new { error = "Local agent pairing required" });
                return;
            }

            if (request.HttpMethod != "GET")
            {
                response.StatusCode = 405;
                await Write(response, new { error = "Method not allowed" });
                return;
            }

            if (request.Url?.AbsolutePath == "/health")
            {
                await Write(response, new { name = "SANGREX PC Agent", status = "online", version = "1.0.0" });
            }
            else if (request.Url?.AbsolutePath == "/api/system")
            {
                var memory = new MemoryStatusEx { Length = (uint)Marshal.SizeOf<MemoryStatusEx>() };
                GlobalMemoryStatusEx(ref memory);
                var before = ReadCpuTimes();
                await Task.Delay(350, cancellationToken);
                var after = ReadCpuTimes();
                var totalDelta = after.Total - before.Total;
                var idleDelta = after.Idle - before.Idle;
                var cpuPercent = totalDelta == 0 ? 0 :
                    Math.Clamp(100.0 * (totalDelta - idleDelta) / totalDelta, 0, 100);

                await Write(response, new
                {
                    computerName = Environment.MachineName,
                    operatingSystem = RuntimeInformation.OSDescription,
                    architecture = RuntimeInformation.OSArchitecture.ToString(),
                    processorCount = Environment.ProcessorCount,
                    cpuUsagePercent = Math.Round(cpuPercent, 1),
                    memoryTotalBytes = memory.TotalPhys,
                    memoryAvailableBytes = memory.AvailablePhys,
                    memoryUsedPercent = memory.MemoryLoad,
                    agentVersion = "1.0.0",
                    readOnly = true
                });
            }
            else if (request.Url?.AbsolutePath == "/api/network")
            {
                var adapters = NetworkInterface.GetAllNetworkInterfaces()
                    .Where(adapter => adapter.NetworkInterfaceType != NetworkInterfaceType.Loopback)
                    .Select(adapter =>
                    {
                        var properties = adapter.GetIPProperties();
                        return new
                        {
                            name = adapter.Name,
                            description = adapter.Description,
                            status = adapter.OperationalStatus.ToString(),
                            type = adapter.NetworkInterfaceType.ToString(),
                            speedBitsPerSecond = adapter.Speed,
                            macAddress = adapter.GetPhysicalAddress().ToString(),
                            addresses = properties.UnicastAddresses.Select(x => x.Address.ToString()).ToArray(),
                            gateways = properties.GatewayAddresses.Select(x => x.Address.ToString()).ToArray(),
                            dnsServers = properties.DnsAddresses.Select(x => x.ToString()).ToArray()
                        };
                    }).ToArray();
                await Write(response, new { adapters, capturedAtUtc = DateTimeOffset.UtcNow });
            }
            else if (request.Url?.AbsolutePath == "/api/storage")
            {
                var drives = DriveInfo.GetDrives()
                    .Where(drive => drive.IsReady)
                    .Select(drive => new
                    {
                        name = drive.Name,
                        label = drive.VolumeLabel,
                        format = drive.DriveFormat,
                        driveType = drive.DriveType.ToString(),
                        totalBytes = drive.TotalSize,
                        availableBytes = drive.AvailableFreeSpace,
                        usedBytes = drive.TotalSize - drive.AvailableFreeSpace
                    }).ToArray();
                await Write(response, new { drives, capturedAtUtc = DateTimeOffset.UtcNow });
            }
            else
            {
                response.StatusCode = 404;
                await Write(response, new { error = "Not found" });
            }
        }
        catch
        {
            try { context.Response.StatusCode = 500; context.Response.Close(); } catch { }
        }
    }

    private static async Task Write(HttpListenerResponse response, object value)
    {
        response.ContentType = "application/json; charset=utf-8";
        var bytes = JsonSerializer.SerializeToUtf8Bytes(value);
        response.ContentLength64 = bytes.Length;
        await response.OutputStream.WriteAsync(bytes);
        response.Close();
    }
}
