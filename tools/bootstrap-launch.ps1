$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$LdcRoot = Join-Path $Root '.ldc'
$BootstrapDir = Join-Path $LdcRoot 'bootstrap'
New-Item -ItemType Directory -Force -Path $BootstrapDir | Out-Null
$Stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$LogPath = Join-Path $BootstrapDir "bootstrap-$Stamp.log"

function Write-BootstrapLog([string]$Message) {
    $line = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $Message"
    Add-Content -Path $LogPath -Value $line -Encoding UTF8
    Write-Host $line
}

function Require-Command([string]$Name, [string]$Help) {
    $cmd = Get-Command $Name -ErrorAction SilentlyContinue
    if (-not $cmd) { throw "$Name is required. $Help" }
    return $cmd
}

function Invoke-NativeLogged([string]$FilePath, [string[]]$Arguments = @()) {
    # Windows PowerShell 5.1 can promote redirected native stderr records to
    # terminating errors when the caller uses ErrorActionPreference=Stop.
    # Native tools such as npm legitimately write notices/warnings to stderr
    # even when they exit 0. Log both streams, then trust the native exit code.
    $previousErrorActionPreference = $ErrorActionPreference
    $nativeExitCode = $null
    try {
        $ErrorActionPreference = 'Continue'
        & $FilePath @Arguments 2>&1 | ForEach-Object { Write-BootstrapLog ([string]$_) }
        $nativeExitCode = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $previousErrorActionPreference
    }
    if ($null -eq $nativeExitCode) { return 0 }
    return [int]$nativeExitCode
}

try {
    Set-Location $Root
    Write-BootstrapLog "Rush ID Maker one-click bootstrap starting from $Root"

    $node = Require-Command 'node.exe' 'Install Node.js 22.12 or newer, then run this launcher again.'
    $npm = Require-Command 'npm.cmd' 'Install Node.js/npm, then run this launcher again.'
    Write-BootstrapLog "Node: $($node.Source)"
    Write-BootstrapLog "npm: $($npm.Source)"

    # v0.12.106: Microsoft WinApp CLI is the Windows-native UI Automation/WGC
    # provider for display-scaling evidence. Install the pinned public-preview
    # build only when it is missing; do not silently upgrade an existing install.
    $winapp = Get-Command 'winapp.exe' -ErrorAction SilentlyContinue
    if (-not $winapp) {
        $winget = Get-Command 'winget.exe' -ErrorAction SilentlyContinue
        if (-not $winget) {
            throw 'Microsoft WinApp CLI 0.7.0 is required for Windows display-scaling evidence. Install it with: winget install Microsoft.winappcli --version 0.7.0 --source winget'
        }
        Write-BootstrapLog 'Microsoft WinApp CLI is missing. Installing pinned Microsoft.winappcli 0.7.0 for UI Automation/WGC evidence.'
        $exitCode = Invoke-NativeLogged $winget.Source @('install','Microsoft.winappcli','--version','0.7.0','--source','winget','--accept-source-agreements','--accept-package-agreements','--silent')
        if ($exitCode -ne 0) { throw "Microsoft WinApp CLI installation failed with exit code $exitCode" }
        $winapp = Get-Command 'winapp.exe' -ErrorAction SilentlyContinue
    }
    if (-not $winapp) { throw 'Microsoft WinApp CLI was not found after setup.' }
    Write-BootstrapLog "WinApp CLI: $($winapp.Source)"

    $pkg = Get-Content (Join-Path $Root 'package.json') -Raw | ConvertFrom-Json
    Write-BootstrapLog "Candidate version: v$($pkg.version)"

    $electronCmd = Join-Path $Root 'node_modules\.bin\electron.cmd'
    $electronExe = Join-Path $Root 'node_modules\electron\dist\electron.exe'
    $playwrightPackage = Join-Path $Root 'node_modules\playwright-core\package.json'
    $needsDependencies = -not (Test-Path $electronCmd) -or -not (Test-Path $playwrightPackage)
    if (-not $needsDependencies -and (Test-Path $playwrightPackage)) {
        try {
            $playwrightInfo = Get-Content $playwrightPackage -Raw | ConvertFrom-Json
            if ($playwrightInfo.version -ne '1.63.0') { $needsDependencies = $true }
        } catch { $needsDependencies = $true }
    }
    if ($needsDependencies) {
        Write-BootstrapLog 'Dependencies or the Playwright automation runtime are missing/outdated. Running npm install (first-run setup).'
        $exitCode = Invoke-NativeLogged $npm.Source @('install')
        if ($exitCode -ne 0) { throw "npm install failed with exit code $exitCode" }
    } else {
        Write-BootstrapLog 'Electron + Playwright dependencies already installed; npm install skipped.'
    }
    if (-not (Test-Path $playwrightPackage)) { throw 'playwright-core is missing after dependency setup.' }
    $playwrightInfo = Get-Content $playwrightPackage -Raw | ConvertFrom-Json
    if ($playwrightInfo.version -ne '1.63.0') { throw "playwright-core 1.63.0 is required; found $($playwrightInfo.version)." }
    Write-BootstrapLog "Playwright core: $($playwrightInfo.version)"

    # Historical launcher contract marker: run check:runtime
    Write-BootstrapLog 'Checking Electron runtime compatibility.'
    $exitCode = Invoke-NativeLogged $npm.Source @('run','check:runtime')
    if ($exitCode -ne 0) { throw "Runtime compatibility check failed with exit code $exitCode" }

    if (-not (Test-Path $electronExe)) {
        # Historical launcher contract marker: run electron:install
        Write-BootstrapLog 'Electron binary is not ready. Running explicit Electron install.'
        $exitCode = Invoke-NativeLogged $npm.Source @('run','electron:install')
        if ($exitCode -ne 0) { throw "Electron install failed with exit code $exitCode" }
    }

    $facePython = Join-Path $Root '.face-engine\Scripts\python.exe'
    if (-not (Test-Path $facePython)) {
        Write-BootstrapLog 'Local face engine is not installed. Running safe first-run face-engine setup.'
        $exitCode = Invoke-NativeLogged 'powershell.exe' @('-NoProfile','-ExecutionPolicy','Bypass','-File',(Join-Path $Root 'tools\install-face-engine.ps1'))
        if ($exitCode -ne 0) { throw "Face-engine setup failed with exit code $exitCode" }
    } else {
        Write-BootstrapLog 'Local face engine already present; setup skipped.'
    }

    Write-BootstrapLog 'Running protected-source/preflight verification.'
    $exitCode = Invoke-NativeLogged $npm.Source @('run','pilot:preflight')
    if ($exitCode -ne 0) { throw "Preflight failed with exit code $exitCode" }

    $env:RUSH_ID_AUTO_LAUNCH_APP = '1'
    $env:RUSH_ID_NODE_EXE = $node.Source
    Write-BootstrapLog 'Launching LDC and Rush ID Maker.'
    Start-Process -FilePath $npm.Source -ArgumentList @('run','ldc') -WorkingDirectory $Root -WindowStyle Hidden | Out-Null
    Write-BootstrapLog "Startup request completed. Bootstrap log: $LogPath"
    exit 0
} catch {
    Write-BootstrapLog "ERROR: $($_.Exception.Message)"
    Write-BootstrapLog "Startup stopped safely. Bootstrap log: $LogPath"
    exit 1
}
