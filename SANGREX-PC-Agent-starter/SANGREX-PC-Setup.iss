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
SetupIconFile=..\SANGREX-PC-Desktop\sangrex.ico
UninstallDisplayIcon={app}\SANGREX-PC.exe
Compression=lzma2
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=admin
WizardStyle=modern
CloseApplications=yes
RestartApplications=no

[Files]
Source: "..\artifacts\SANGREX-PC-Agent-win-x64\SANGREX-PC-Agent.exe"; DestDir: "{app}\Agent"; Flags: ignoreversion
Source: "..\artifacts\SANGREX-PC-Agent-win-x64\install-service.ps1"; DestDir: "{app}\Agent"; Flags: ignoreversion
Source: "..\artifacts\SANGREX-PC-Agent-win-x64\uninstall-service.ps1"; DestDir: "{app}\Agent"; Flags: ignoreversion
Source: "..\artifacts\SANGREX-PC-Desktop-win-x64\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\SANGREX PC"; Filename: "{app}\SANGREX-PC.exe"; IconFilename: "{app}\SANGREX-PC.exe"
Name: "{autodesktop}\SANGREX PC"; Filename: "{app}\SANGREX-PC.exe"; IconFilename: "{app}\SANGREX-PC.exe"

[Run]
Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Agent\install-service.ps1"""; Flags: runhidden waituntilterminated; StatusMsg: "Installing SANGREX PC system service..."
Filename: "{app}\SANGREX-PC.exe"; Description: "Launch SANGREX PC"; Flags: postinstall nowait skipifsilent

[UninstallRun]
Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Agent\uninstall-service.ps1"""; Flags: runhidden waituntilterminated
