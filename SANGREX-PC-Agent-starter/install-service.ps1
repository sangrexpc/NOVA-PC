# SANGREX PC Agent - one-time Windows service installer
# Run this script once from an elevated PowerShell window.
$ErrorActionPreference = 'Stop'
$serviceName = 'SANGREXPCAgent'
$installDir = Join-Path $env:ProgramFiles 'SANGREX\PC Agent'
$exe = Join-Path $installDir 'SANGREX-PC-Agent.exe'

if (-not ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw 'Please run the installer as Administrator.'
}

New-Item -ItemType Directory -Force -Path $installDir | Out-Null
$source = Join-Path $PSScriptRoot 'publish'
if (-not (Test-Path (Join-Path $source 'SANGREX-PC-Agent.exe'))) {
  $source = $PSScriptRoot
}
Copy-Item -Path (Join-Path $source '*') -Destination $installDir -Recurse -Force

# Permit the LocalSystem service to bind only its loopback HTTP endpoint.
& netsh.exe http add urlacl url=http://127.0.0.1:47831/ user='NT AUTHORITY\SYSTEM' | Out-Null

if (Get-Service -Name $serviceName -ErrorAction SilentlyContinue) {
  Stop-Service -Name $serviceName -Force -ErrorAction SilentlyContinue
  & sc.exe delete $serviceName | Out-Null
  Start-Sleep -Seconds 2
}
& sc.exe create $serviceName binPath= "`"$exe`"" start= auto DisplayName= "`"SANGREX PC Agent`""
if ($LASTEXITCODE -ne 0) { throw 'Windows service creation failed.' }
& sc.exe description $serviceName 'Local SANGREX PC device integration service.'
Start-Service -Name $serviceName
Write-Host 'SANGREX PC Agent installed and started.' -ForegroundColor Green
