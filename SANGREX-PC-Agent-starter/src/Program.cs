using System.Diagnostics;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Runtime.InteropServices;

namespace SangrexPcAgent;

internal static class Program
{
    private const int Port = 47831;
    private static readonly string Token = Convert.ToHexString(RandomNumberGenerator.GetBytes(24)).ToLowerInvariant();
    private static readonly string[] AllowedOrigins =
    [
        "https://nova-pc.sangrexpc.workers.dev"
    ];

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GlobalMemoryStatusEx(ref MEMORYSTATUSEX lpBuffer);

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Auto)]
    private struct MEMORYSTATUSEX
    {
        public uint dwLength;
        public uint dwMemoryLoad;
        public ulong ullTotalPhys;
        public ulong ullAvailPhys;
        public ulong ullTotalPageFile;
        public ulong ullAvailPageFile;
        public ulong ullTotalVirtual;
        public ulong ullAvailVirtual;
        public ulong ullAvailExtendedVirtual;
    }

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetSystemTimes(out FILETIME idle, out FILETIME kernel, out FILETIME user);

    [StructLayout(LayoutKind.Sequential)]
    private struct FILETIME { public uint Low; public uint High; }

    private static ulong ToUInt64(FILETIME t) => ((ulong)t.High << 32) | t.Low;
    private static (ulong idle, ulong total) ReadCpuTimes()
    {
        GetSystemTimes(out var idle, out var kernel, out var user);
        return (ToUInt64(idle), ToUInt64(kernel) + ToUInt64(user));
    }

    private static async Task Main()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.WriteLine("SANGREX PC Agent يعمل على Windows فقط.");
            return;
        }

        using var listener = new HttpListener();
        listener.Prefixes.Add($"http://127.0.0.1:{Port}/");
        try { listener.Start(); }
        catch (HttpListenerException)
        {
            Console.WriteLine($"تعذر تشغيل الخدمة على المنفذ {Port}. أغلق نسخة أخرى من البرنامج أو أعد المحاولة.");
            return;
        }

        Console.WriteLine("SANGREX PC Agent is running.");
        Console.WriteLine($"Local address: http://127.0.0.1:{Port}/");
        Console.WriteLine($"Access token: {Token}");
        Console.WriteLine("Keep this window open while using the local agent. Press Ctrl+C to stop.");

        while (listener.IsListening)
        {
            HttpListenerContext ctx;
            try { ctx = await listener.GetContextAsync(); }
            catch (HttpListenerException) { break; }
            _ = Task.Run(() => Handle(ctx));
        }
    }

    private static async Task Handle(HttpListenerContext ctx)
    {
        try
        {
            var req = ctx.Request;
            var res = ctx.Response;
            res.Headers["Cache-Control"] = "no-store";
            res.Headers["X-Content-Type-Options"] = "nosniff";

            var origin = req.Headers["Origin"];
            if (!string.IsNullOrEmpty(origin) && AllowedOrigins.Contains(origin, StringComparer.Ordinal))
            {
                res.Headers["Access-Control-Allow-Origin"] = origin;
                res.Headers["Vary"] = "Origin";
                res.Headers["Access-Control-Allow-Headers"] = "Content-Type, X-SANGREX-Token";
                res.Headers["Access-Control-Allow-Methods"] = "GET, OPTIONS";
            }
            else if (!string.IsNullOrEmpty(origin))
            {
                res.StatusCode = 403;
                await Write(res, new { error = "Origin not allowed" });
                return;
            }

            if (req.HttpMethod == "OPTIONS") { res.StatusCode = 204; res.Close(); return; }
            if (req.RemoteEndPoint?.Address is null ||
                !IPAddress.IsLoopback(req.RemoteEndPoint.Address))
            {
                res.StatusCode = 403;
                await Write(res, new { error = "Local connections only" });
                return;
            }

            if (!CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(req.Headers["X-SANGREX-Token"] ?? ""),
                Encoding.UTF8.GetBytes(Token)))
            {
                res.StatusCode = 401;
                await Write(res, new { error = "Invalid or missing local access token" });
                return;
            }

            if (req.HttpMethod != "GET")
            {
                res.StatusCode = 405;
                await Write(res, new { error = "Read-only API" });
                return;
            }

            if (req.Url?.AbsolutePath == "/health")
            {
                await Write(res, new { name = "SANGREX PC Agent", status = "online", version = "0.1.0" });
            }
            else if (req.Url?.AbsolutePath == "/api/system")
            {
                var mem = new MEMORYSTATUSEX { dwLength = (uint)Marshal.SizeOf<MEMORYSTATUSEX>() };
                GlobalMemoryStatusEx(ref mem);
                var cpu = ReadCpuTimes();
                await Task.Delay(350);
                var cpu2 = ReadCpuTimes();
                var totalDelta = cpu2.total - cpu.total;
                var idleDelta = cpu2.idle - cpu.idle;
                var cpuPercent = totalDelta == 0 ? 0 : Math.Clamp(100.0 * (totalDelta - idleDelta) / totalDelta, 0, 100);
                await Write(res, new
                {
                    computerName = Environment.MachineName,
                    operatingSystem = RuntimeInformation.OSDescription,
                    architecture = RuntimeInformation.OSArchitecture.ToString(),
                    processorCount = Environment.ProcessorCount,
                    cpuUsagePercent = Math.Round(cpuPercent, 1),
                    memoryTotalBytes = mem.ullTotalPhys,
                    memoryAvailableBytes = mem.ullAvailPhys,
                    memoryUsedPercent = mem.dwMemoryLoad,
                    agentVersion = "0.1.0",
                    readOnly = true
                });
            }
            else
            {
                res.StatusCode = 404;
                await Write(res, new { error = "Not found" });
            }
        }
        catch
        {
            try { ctx.Response.StatusCode = 500; ctx.Response.Close(); } catch { }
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
