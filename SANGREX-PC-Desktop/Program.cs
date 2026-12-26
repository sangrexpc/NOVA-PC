using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Diagnostics;

namespace SangrexPcDesktop;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new MainWindow());
    }
}

internal sealed class MainWindow : Form
{
    private const string AppUrl = "https://nova-pc.sangrexpc.workers.dev";
    private readonly WebView2 browser = new() { Dock = DockStyle.Fill };
    private Process? agentProcess;
    private readonly Panel header = new() { Dock = DockStyle.Top, Height = 42, BackColor = Color.FromArgb(16, 24, 31) };
    private readonly Label status = new() { Dock = DockStyle.Right, Width = 170, TextAlign = ContentAlignment.MiddleCenter, ForeColor = Color.FromArgb(120, 220, 207), Font = new Font("Segoe UI", 9) };

    public MainWindow()
    {
        Text = "SANGREX PC";
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(1050, 680);
        Size = new Size(1440, 900);
        BackColor = Color.FromArgb(11, 17, 23);
        Icon = LoadIcon();
        var brand = new Label
        {
            Text = "◆  SANGREX PC",
            Dock = DockStyle.Left,
            Width = 250,
            TextAlign = ContentAlignment.MiddleLeft,
            Padding = new Padding(16, 0, 0, 0),
            ForeColor = Color.White,
            Font = new Font("Segoe UI Semibold", 11)
        };
        header.Controls.Add(status);
        header.Controls.Add(brand);
        Controls.Add(browser);
        Controls.Add(header);
        Shown += async (_, _) => await InitializeBrowser();
        FormClosed += (_, _) =>
        {
            try { if (agentProcess is { HasExited: false }) agentProcess.Kill(entireProcessTree: true); } catch { }
            agentProcess?.Dispose();
        };
    }

    private static Icon? LoadIcon()
    {
        try
        {
            var path = Path.Combine(AppContext.BaseDirectory, "sangrex.ico");
            return File.Exists(path) ? new Icon(path) : null;
        }
        catch { return null; }
    }

    private async Task InitializeBrowser()
    {
        try
        {
            status.Text = "STARTING LOCAL PC AGENT";
            var agentPath = Path.Combine(AppContext.BaseDirectory, "Agent", "SANGREX-PC-Agent.exe");
            if (File.Exists(agentPath))
            {
                agentProcess = Process.Start(new ProcessStartInfo
                {
                    FileName = agentPath,
                    WorkingDirectory = Path.GetDirectoryName(agentPath)!,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    WindowStyle = ProcessWindowStyle.Hidden
                });
                await Task.Delay(1200);
            }
            var userData = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "SANGREX", "PC", "WebView");
            Directory.CreateDirectory(userData);
            var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: userData);
            await browser.EnsureCoreWebView2Async(environment);
            browser.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
            browser.CoreWebView2.Settings.IsStatusBarEnabled = false;
            browser.CoreWebView2.Settings.AreDevToolsEnabled = false;
            browser.CoreWebView2.Settings.IsZoomControlEnabled = true;
            browser.CoreWebView2.NewWindowRequested += (_, e) =>
            {
                e.Handled = true;
                OpenExternal(e.Uri);
            };
            browser.CoreWebView2.NavigationStarting += (_, e) =>
            {
                if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var uri) &&
                    uri.Host != "nova-pc.sangrexpc.workers.dev" &&
                    uri.Host != "127.0.0.1")
                {
                    e.Cancel = true;
                    OpenExternal(e.Uri);
                }
            };
            browser.CoreWebView2.NavigationCompleted += (_, e) =>
                status.Text = e.IsSuccess ? "SANGREX PC  •  CONNECTED" : "CONNECTION ISSUE";
            browser.Source = new Uri(AppUrl);
        }
        catch (Exception ex)
        {
            status.Text = "WEB RUNTIME UNAVAILABLE";
            MessageBox.Show(
                "SANGREX PC could not start its embedded web runtime. Install Microsoft Edge WebView2 Runtime, then reopen the app.\n\n" + ex.Message,
                "SANGREX PC",
                MessageBoxButtons.OK,
                MessageBoxIcon.Warning);
            try { Process.Start(new ProcessStartInfo(AppUrl) { UseShellExecute = true }); } catch { }
            Close();
        }
    }

    private static void OpenExternal(string address)
    {
        if (!Uri.TryCreate(address, UriKind.Absolute, out var uri)) return;
        if (uri.Scheme is not ("https" or "http" or "mailto")) return;
        try { Process.Start(new ProcessStartInfo(uri.ToString()) { UseShellExecute = true }); } catch { }
    }
}
