param(
  [Parameter(Mandatory=$true)]
  [ValidateSet('Get','Verify','Focus')]
  [string]$Action,

  [Parameter(Mandatory=$false)]
  [string]$WindowHandleHex = '',

  [Parameter(Mandatory=$false)]
  [ValidateRange(250,10000)]
  [int]$TimeoutMs = 3000
)

$ErrorActionPreference = 'Stop'

Add-Type @'
using System;
using System.Runtime.InteropServices;
using System.Text;
public static class RushForegroundNative {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr hWnd);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
}
'@

function Convert-HexToIntPtr([string]$Hex) {
  if ([string]::IsNullOrWhiteSpace($Hex)) { return [IntPtr]::Zero }
  $clean = $Hex.Trim() -replace '^0[xX]',''
  if ($clean -notmatch '^[0-9A-Fa-f]+$') { throw "Invalid native window handle: $Hex" }
  $value = [Convert]::ToUInt64($clean, 16)
  if ([IntPtr]::Size -eq 8) { return [IntPtr]([Int64]$value) }
  return [IntPtr]([Int32]$value)
}

function Get-WindowSnapshot([IntPtr]$Handle) {
  if ($Handle -eq [IntPtr]::Zero) {
    return [ordered]@{ handleHex='0x0'; processId=0; processName=''; title=''; visible=$false }
  }
  [uint32]$windowProcessId = 0
  [void][RushForegroundNative]::GetWindowThreadProcessId($Handle, [ref]$windowProcessId)
  $length = [RushForegroundNative]::GetWindowTextLength($Handle)
  $builder = New-Object System.Text.StringBuilder ([Math]::Max(2, $length + 1))
  [void][RushForegroundNative]::GetWindowText($Handle, $builder, $builder.Capacity)
  $processName = ''
  try { $processName = (Get-Process -Id $windowProcessId -ErrorAction Stop).ProcessName } catch {}
  return [ordered]@{
    handleHex = ('0x{0:X}' -f $Handle.ToInt64())
    processId = [int]$windowProcessId
    processName = $processName
    title = $builder.ToString()
    visible = [RushForegroundNative]::IsWindowVisible($Handle)
  }
}

function Emit([bool]$Ok, [string]$Status, [IntPtr]$Expected, [bool]$SetRequested, [bool]$SetReturned) {
  $foreground = [RushForegroundNative]::GetForegroundWindow()
  [ordered]@{
    ok = $Ok
    action = $Action
    status = $Status
    expectedHandleHex = if ($Expected -eq [IntPtr]::Zero) { '' } else { ('0x{0:X}' -f $Expected.ToInt64()) }
    setForegroundRequested = $SetRequested
    setForegroundReturned = $SetReturned
    foreground = Get-WindowSnapshot $foreground
    checkedAt = (Get-Date).ToUniversalTime().ToString('o')
  } | ConvertTo-Json -Compress
}

try {
  $expected = Convert-HexToIntPtr $WindowHandleHex
  if ($Action -eq 'Get') {
    $foreground = [RushForegroundNative]::GetForegroundWindow()
    Emit ($foreground -ne [IntPtr]::Zero) 'OBSERVED' ([IntPtr]::Zero) $false $false
    exit 0
  }

  if ($expected -eq [IntPtr]::Zero -or -not [RushForegroundNative]::IsWindow($expected)) {
    Emit $false 'INVALID_WINDOW' $expected $false $false
    exit 3
  }

  if ($Action -eq 'Verify') {
    $deadline = [Environment]::TickCount64 + $TimeoutMs
    do {
      $foreground = [RushForegroundNative]::GetForegroundWindow()
      if ($foreground -eq $expected) {
        Emit $true 'FOREGROUND_VERIFIED' $expected $false $false
        exit 0
      }
      Start-Sleep -Milliseconds 100
    } while ([Environment]::TickCount64 -lt $deadline)

    Emit $false 'FOREGROUND_VERIFY_FAILED' $expected $false $false
    exit 4
  }

  # Restore/show without changing size, ask Windows to put this exact HWND on top,
  # then verify with GetForegroundWindow. Windows is allowed to deny the request;
  # denial is a gate failure rather than a false PASS.
  [void][RushForegroundNative]::ShowWindowAsync($expected, 9) # SW_RESTORE
  [void][RushForegroundNative]::BringWindowToTop($expected)
  $setReturned = [RushForegroundNative]::SetForegroundWindow($expected)

  $deadline = [Environment]::TickCount64 + $TimeoutMs
  do {
    $foreground = [RushForegroundNative]::GetForegroundWindow()
    if ($foreground -eq $expected) {
      Emit $true 'FOREGROUND_VERIFIED' $expected $true $setReturned
      exit 0
    }
    Start-Sleep -Milliseconds 100
  } while ([Environment]::TickCount64 -lt $deadline)

  Emit $false 'FOREGROUND_VERIFY_FAILED' $expected $true $setReturned
  exit 4
} catch {
  [ordered]@{ ok=$false; action=$Action; status='ERROR'; error=$_.Exception.Message; checkedAt=(Get-Date).ToUniversalTime().ToString('o') } | ConvertTo-Json -Compress
  exit 2
}
