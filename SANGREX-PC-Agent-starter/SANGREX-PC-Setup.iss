#define MyAppName "SANGREX PC"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "SANGREX PC"

[Setup]
AppId={{A86F5F6D-2B42-4C51-A2C9-5D18C2B5E917}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={autopf}\SANGREX PC
DefaultGroupName=SANGREX PC
OutputDir=output
OutputBaseFilename=SANGREX-PC-Setup-Windows-x64
Compression=lzma2
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=admin
WizardStyle=modern
UninstallDisplayIcon={app}\Agent\SANGREX-PC-Agent.exe

[Files]
Source: "..\artifacts\SANGREX-PC-Agent-win-x64\SANGREX-PC-Agent.exe"; DestDir: "{app}\Agent"; Flags: ignoreversion
Source: "install-service.ps1"; DestDir: "{app}\Agent"; Flags: ignoreversion
Source: "uninstall-service.ps1"; DestDir: "{app}\Agent"; Flags: ignoreversion

[Icons]
Name: "{group}\SANGREX PC"; Filename: "https://nova-pc.sangrexpc.workers.dev"
Name: "{autodesktop}\SANGREX PC"; Filename: "https://nova-pc.sangrexpc.workers.dev"

[Run]
Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Agent\install-service.ps1"""; Flags: runhidden waituntilterminated; StatusMsg: "Installing the local SANGREX PC service..."

[UninstallRun]
Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Agent\uninstall-service.ps1"""; Flags: runhidden waituntilterminated
