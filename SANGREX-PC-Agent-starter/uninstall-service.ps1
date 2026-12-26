# SANGREX PC Agent - Windows service uninstaller
# Run as Administrator.
$ErrorActionPreference = 'Stop'
$serviceName = 'SANGREXPCAgent'
if (-not ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw 'Please run this script as Administrator.'
}
Stop-Service -Name $serviceName -Force -ErrorAction SilentlyContinue
& sc.exe delete $serviceName
Write-Host 'Service removed. Installed files and local pairing data were kept.' -ForegroundColor Yellow
