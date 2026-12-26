$ErrorActionPreference = 'Continue'
$serviceName = 'SANGREXPCAgent'
if (-not ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw 'Administrator privileges are required to remove the SANGREX PC service.'
}
Stop-Service -Name $serviceName -Force -ErrorAction SilentlyContinue
& sc.exe delete $serviceName | Out-Null
& netsh.exe http delete urlacl url=http://127.0.0.1:47831/ | Out-Null
Write-Host 'SANGREX PC service removed.' -ForegroundColor Green
