# SANGREX PC Agent - register a loopback URL for the signed-in Windows user.
$ErrorActionPreference = 'Stop'
if (-not ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw 'Please run the installer as Administrator.'
}
$currentSid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
# Remove the legacy SYSTEM service from older SANGREX PC installations.
if (Get-Service -Name 'SANGREXPCAgent' -ErrorAction SilentlyContinue) {
  Stop-Service -Name 'SANGREXPCAgent' -Force -ErrorAction SilentlyContinue
  & sc.exe delete 'SANGREXPCAgent' | Out-Null
  Start-Sleep -Seconds 2
}
& netsh.exe http delete urlacl url=http://127.0.0.1:47831/ 2>$null | Out-Null
& netsh.exe http add urlacl url=http://127.0.0.1:47831/ user=$currentSid | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Could not reserve the local SANGREX endpoint for this Windows user.' }
Write-Host 'SANGREX PC local agent is configured for the signed-in user.' -ForegroundColor Green
