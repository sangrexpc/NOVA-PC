$ErrorActionPreference = 'Continue'
if (-not ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw 'Administrator privileges are required to remove SANGREX PC local endpoint registration.'
}
if (Get-Service -Name 'SANGREXPCAgent' -ErrorAction SilentlyContinue) {
  Stop-Service -Name 'SANGREXPCAgent' -Force -ErrorAction SilentlyContinue
  & sc.exe delete 'SANGREXPCAgent' | Out-Null
}
& netsh.exe http delete urlacl url=http://127.0.0.1:47831/ | Out-Null
Write-Host 'SANGREX PC local endpoint registration removed.' -ForegroundColor Green
