using System.Diagnostics;
using System.Net;
using System.Net.NetworkInformation;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Win32;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace SangrexPcAgent;

internal static class Program
{
    public static void Main(string[] args) =>
        Host.CreateDefaultBuilder(args)
            .ConfigureServices(services => services.AddHostedService<AgentWorker>())
            .Build().Run();
}

internal sealed class AgentWorker : BackgroundService
{
    private const int Port = 47831;
    private static readonly string Token = LoadOrCreateToken();
    private static readonly string[] AllowedOrigins = ["https://nova-pc.sangrexpc.workers.dev"];
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GlobalMemoryStatusEx(ref MemoryStatusEx value);
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Auto)]
    private struct MemoryStatusEx
    {
        public uint Length, MemoryLoad;
        public ulong TotalPhys, AvailablePhys, TotalPageFile, AvailablePageFile, TotalVirtual, AvailableVirtual, AvailableExtendedVirtual;
    }
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetSystemTimes(out FileTime idle, out FileTime kernel, out FileTime user);
    [StructLayout(LayoutKind.Sequential)]
    private struct FileTime { public uint Low, High; }
    private static ulong ToUInt64(FileTime t) => ((ulong)t.High << 32) | t.Low;
    private static (ulong Idle, ulong Total) ReadCpuTimes()
    {
        GetSystemTimes(out var idle, out var kernel, out var user);
        return (ToUInt64(idle), ToUInt64(kernel) + ToUInt64(user));
    }

    private static string LoadOrCreateToken()
    {
        var directory = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData), "SANGREX", "PC Agent");
        Directory.CreateDirectory(directory);
        var path = Path.Combine(directory, "agent.token");
        if (File.Exists(path))
        {
            var existing = File.ReadAllText(path).Trim();
            if (existing.Length >= 48) return existing;
        }
        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLowerInvariant();
        File.WriteAllText(path, token, Encoding.UTF8);
        try { File.SetAttributes(path, FileAttributes.Hidden); } catch { }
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
                response.Headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
                if (request.Headers["Access-Control-Request-Private-Network"] == "true")
                    response.Headers["Access-Control-Allow-Private-Network"] = "true";
            }
            if (request.HttpMethod == "OPTIONS") { response.StatusCode = 204; response.Close(); return; }
            if (request.RemoteEndPoint?.Address is null || !IPAddress.IsLoopback(request.RemoteEndPoint.Address))
            {
                response.StatusCode = 403;
                await Write(response, new { error = "Local connections only" });
                return;
            }
            if (request.Url?.AbsolutePath == "/api/pair" && request.HttpMethod == "GET")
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

            var path = request.Url?.AbsolutePath ?? "/";
            if (request.HttpMethod == "GET" && path == "/health")
                await Write(response, new { name = "SANGREX PC Agent", status = "online", version = "1.1.0", capabilities = new[] { "system", "network-diagnostics", "storage", "file-browse", "steam-library", "installed-apps" } });
            else if (request.HttpMethod == "GET" && path == "/api/system")
                await Write(response, await GetSystemInfo(cancellationToken));
            else if (request.HttpMethod == "GET" && path == "/api/network")
                await Write(response, await GetNetworkInfo(cancellationToken));
            else if (request.HttpMethod == "GET" && path == "/api/storage")
                await Write(response, GetStorageInfo());
            else if (request.HttpMethod == "GET" && path == "/api/apps")
                await Write(response, GetInstalledApps());
            else if (request.HttpMethod == "GET" && path == "/api/files")
            {
                var requested = request.QueryString["path"];
                await Write(response, BrowseFiles(requested));
            }
            else if (request.HttpMethod == "GET" && path == "/api/games")
                await Write(response, GetSteamGames());
            else if (request.HttpMethod == "POST" && path == "/api/games/launch")
            {
                using var body = await JsonDocument.ParseAsync(request.InputStream, cancellationToken: cancellationToken);
                var appId = body.RootElement.GetProperty("appId").GetString() ?? "";
                if (!Regex.IsMatch(appId, @"^\d{1,12}$")) { response.StatusCode = 400; await Write(response, new { error = "Invalid Steam app ID" }); return; }
                Process.Start(new ProcessStartInfo($"steam://rungameid/{appId}") { UseShellExecute = true });
                await Write(response, new { launched = true, appId });
            }
            else
            {
                response.StatusCode = 404;
                await Write(response, new { error = "Not found" });
            }
        }
        catch (UnauthorizedAccessException)
        {
            try { context.Response.StatusCode = 403; await Write(context.Response, new { error = "Access denied by Windows permissions" }); } catch { }
        }
        catch (Exception ex)
        {
            try { context.Response.StatusCode = 500; await Write(context.Response, new { error = "Agent operation failed", detail = ex.Message }); } catch { }
        }
    }

    private static async Task<object> GetSystemInfo(CancellationToken cancellationToken)
    {
        var memory = new MemoryStatusEx { Length = (uint)Marshal.SizeOf<MemoryStatusEx>() };
        GlobalMemoryStatusEx(ref memory);
        var before = ReadCpuTimes();
        await Task.Delay(350, cancellationToken);
        var after = ReadCpuTimes();
        var totalDelta = after.Total - before.Total;
        var idleDelta = after.Idle - before.Idle;
        var cpuPercent = totalDelta == 0 ? 0 : Math.Clamp(100.0 * (totalDelta - idleDelta) / totalDelta, 0, 100);
        return new
        {
            computerName = Environment.MachineName,
            operatingSystem = RuntimeInformation.OSDescription,
            architecture = RuntimeInformation.OSArchitecture.ToString(),
            processorCount = Environment.ProcessorCount,
            cpuUsagePercent = Math.Round(cpuPercent, 1),
            memoryTotalBytes = memory.TotalPhys,
            memoryAvailableBytes = memory.AvailablePhys,
            memoryUsedPercent = memory.MemoryLoad,
            agentVersion = "1.2.0",
            readOnly = true
        };
    }

    private static async Task<object> GetNetworkInfo(CancellationToken cancellationToken)
    {
        var adapters = NetworkInterface.GetAllNetworkInterfaces()
            .Where(a => a.NetworkInterfaceType != NetworkInterfaceType.Loopback)
            .Select(a =>
            {
                var p = a.GetIPProperties();
                return new
                {
                    name = a.Name, description = a.Description, status = a.OperationalStatus.ToString(),
                    type = a.NetworkInterfaceType.ToString(), speedBitsPerSecond = a.Speed,
                    macAddress = a.GetPhysicalAddress().ToString(),
                    addresses = p.UnicastAddresses.Select(x => x.Address.ToString()).ToArray(),
                    gateways = p.GatewayAddresses.Select(x => x.Address.ToString()).ToArray(),
                    dnsServers = p.DnsAddresses.Select(x => x.ToString()).ToArray()
                };
            }).ToArray();
        var wifi = await RunCommand("netsh.exe", "wlan show interfaces", cancellationToken);
        var signal = Regex.Match(wifi, @"(?im)^\s*Signal\s*:\s*(\d+)%");
        var ssid = Regex.Match(wifi, @"(?im)^\s*SSID\s*:\s*(.+)$");
        var gateway = adapters.SelectMany(a => a.gateways).FirstOrDefault(x => IPAddress.TryParse(x, out var ip) && ip.AddressFamily == System.Net.Sockets.AddressFamily.InterNetwork);
        double? gatewayPingMs = null;
        bool? gatewayReachable = null;
        if (!string.IsNullOrWhiteSpace(gateway))
        {
            try
            {
                using var ping = new Ping();
                var result = await ping.SendPingAsync(gateway, 1800);
                gatewayReachable = result.Status == IPStatus.Success;
                if (gatewayReachable == true) gatewayPingMs = result.RoundtripTime;
            }
            catch { gatewayReachable = false; }
        }
        return new
        {
            adapters,
            wifi = new { ssid = ssid.Success ? ssid.Groups[1].Value.Trim() : null, signalPercent = signal.Success ? int.Parse(signal.Groups[1].Value) : (int?)null },
            gateway = new { address = gateway, reachable = gatewayReachable, pingMs = gatewayPingMs },
            capturedAtUtc = DateTimeOffset.UtcNow
        };
    }

    private static object GetInstalledApps()
    {
        var locations = new[]
        {
            (Registry.LocalMachine, @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall"),
            (Registry.LocalMachine, @"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall"),
            (Registry.CurrentUser, @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall")
        };
        var apps = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
        foreach (var (hive, path) in locations)
        {
            using var root = hive.OpenSubKey(path);
            if (root is null) continue;
            foreach (var childName in root.GetSubKeyNames())
            {
                try
                {
                    using var child = root.OpenSubKey(childName);
                    var name = child?.GetValue("DisplayName") as string;
                    if (string.IsNullOrWhiteSpace(name) || child?.GetValue("SystemComponent") is int system && system == 1) continue;
                    var publisher = child?.GetValue("Publisher") as string ?? "";
                    var version = child?.GetValue("DisplayVersion") as string ?? "";
                    apps[name] = new { name, publisher, version };
                }
                catch { }
            }
        }
        var result = apps.Values.Take(300).ToArray();
        return new { apps = result, count = result.Length, capturedAtUtc = DateTimeOffset.UtcNow };
    }
    private static object GetStorageInfo()
    {
        var drives = DriveInfo.GetDrives().Where(d => d.IsReady).Select(d => new
        {
            name = d.Name, label = d.VolumeLabel, format = d.DriveFormat, driveType = d.DriveType.ToString(),
            totalBytes = d.TotalSize, availableBytes = d.AvailableFreeSpace, usedBytes = d.TotalSize - d.AvailableFreeSpace
        }).ToArray();
        return new { drives, capturedAtUtc = DateTimeOffset.UtcNow };
    }

    private static string[] AllowedRoots()
    {
        var profile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        var roots = new[]
        {
            Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
            Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
            Path.Combine(profile, "Downloads"),
            Environment.GetFolderPath(Environment.SpecialFolder.MyPictures),
            Environment.GetFolderPath(Environment.SpecialFolder.MyMusic),
            Environment.GetFolderPath(Environment.SpecialFolder.MyVideos)
        };
        return roots.Where(Directory.Exists).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
    }

    private static object BrowseFiles(string? requested)
    {
        var roots = AllowedRoots();
        if (string.IsNullOrWhiteSpace(requested))
            return new { currentPath = "", roots = roots.Select(p => new { name = Path.GetFileName(p.TrimEnd(Path.DirectorySeparatorChar)), path = p }).ToArray(), entries = Array.Empty<object>() };
        var full = Path.GetFullPath(requested);
        var allowed = roots.Any(root => IsWithin(full, root));
        if (!allowed || !Directory.Exists(full)) throw new UnauthorizedAccessException();
        var dirs = Directory.EnumerateDirectories(full).Take(500).Select(p => new DirectoryInfo(p))
            .Select(d => new { name = d.Name, path = d.FullName, isDirectory = true, size = (long?)null, modifiedUtc = d.LastWriteTimeUtc });
        var files = Directory.EnumerateFiles(full).Take(500).Select(p => new FileInfo(p))
            .Select(f => new { name = f.Name, path = f.FullName, isDirectory = false, size = (long?)f.Length, modifiedUtc = f.LastWriteTimeUtc });
        return new { currentPath = full, roots = roots.Select(p => new { name = Path.GetFileName(p.TrimEnd(Path.DirectorySeparatorChar)), path = p }).ToArray(), entries = dirs.Cast<object>().Concat(files.Cast<object>()).OrderBy(x => x is not null).ToArray() };
    }

    private static bool IsWithin(string path, string root)
    {
        var normalizedRoot = Path.GetFullPath(root).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
        var normalizedPath = Path.GetFullPath(path);
        return normalizedPath.Equals(normalizedRoot.TrimEnd(Path.DirectorySeparatorChar), StringComparison.OrdinalIgnoreCase)
            || normalizedPath.StartsWith(normalizedRoot, StringComparison.OrdinalIgnoreCase);
    }

    private static object GetSteamGames()
    {
        var steamRoots = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var key = Registry.CurrentUser.OpenSubKey(@"Software\Valve\Steam");
        var install = key?.GetValue("SteamPath") as string;
        if (!string.IsNullOrWhiteSpace(install)) steamRoots.Add(install.Replace('/', Path.DirectorySeparatorChar));
        var common = new List<string>();
        foreach (var root in steamRoots)
        {
            common.Add(Path.Combine(root, "steamapps"));
            var libraries = Path.Combine(root, "steamapps", "libraryfolders.vdf");
            if (!File.Exists(libraries)) continue;
            foreach (Match m in Regex.Matches(File.ReadAllText(libraries), "\"path\"\\s*\"([^\"]+)\""))
                common.Add(Path.Combine(m.Groups[1].Value.Replace("\\\\", "\\"), "steamapps"));
        }
        var games = new List<object>();
        foreach (var folder in common.Distinct(StringComparer.OrdinalIgnoreCase))
        {
            if (!Directory.Exists(folder)) continue;
            foreach (var manifest in Directory.EnumerateFiles(folder, "appmanifest_*.acf"))
            {
                var text = File.ReadAllText(manifest);
                var id = Regex.Match(text, "\"appid\"\\s*\"(\\d+)\"");
                var name = Regex.Match(text, "\"name\"\\s*\"([^\"]+)\"");
                var dir = Regex.Match(text, "\"installdir\"\\s*\"([^\"]+)\"");
                if (!id.Success || !name.Success) continue;
                games.Add(new { appId = id.Groups[1].Value, name = name.Groups[1].Value, installPath = dir.Success ? Path.Combine(folder, "common", dir.Groups[1].Value) : "", platform = "Steam" });
            }
        }
        return new { games, count = games.Count, detectedAtUtc = DateTimeOffset.UtcNow };
    }

    private static async Task<string> RunCommand(string file, string args, CancellationToken ct)
    {
        try
        {
            using var process = new Process { StartInfo = new ProcessStartInfo(file, args) { UseShellExecute = false, RedirectStandardOutput = true, RedirectStandardError = true, CreateNoWindow = true } };
            process.Start();
            var output = await process.StandardOutput.ReadToEndAsync(ct);
            await process.WaitForExitAsync(ct);
            return output;
        }
        catch { return ""; }
    }

    private static async Task Write(HttpListenerResponse response, object value)
    {
        response.ContentType = "application/json; charset=utf-8";
        var bytes = JsonSerializer.SerializeToUtf8Bytes(value, JsonOptions);
        response.ContentLength64 = bytes.Length;
        await response.OutputStream.WriteAsync(bytes);
        response.Close();
    }
}
