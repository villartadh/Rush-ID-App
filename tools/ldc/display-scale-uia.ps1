param(
  [Parameter(Mandatory=$true)]
  [ValidateSet('Probe','Set')]
  [string]$Action,

  [Parameter(Mandatory=$true)]
  [ValidateRange(50,500)]
  [int]$TargetPercent
)

$ErrorActionPreference = 'Stop'


Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class RushSettingsWindowNative {
  [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
}
'@


function Emit-Result(
  [bool]$Ok,
  [string]$Status,
  [string]$Detail,
  [string]$SelectedName = '',
  [string]$AcquisitionMethod = '',
  [string]$SettingsDisposition = ''
) {
  [ordered]@{
    ok = $Ok
    action = $Action
    targetPercent = $TargetPercent
    status = $Status
    detail = $Detail
    selectedName = $SelectedName
    acquisitionMethod = $AcquisitionMethod
    settingsDisposition = $SettingsDisposition
  } | ConvertTo-Json -Compress
}

function Try-GetPattern($Element, $Pattern) {
  try { return $Element.GetCurrentPattern($Pattern) } catch { return $null }
}

function Get-SystemSettingsProcessIds {
  try {
    return @(
      Get-Process SystemSettings -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty Id
    )
  } catch {
    return @()
  }
}

function Get-WindowAncestor($Element) {
  if ($null -eq $Element) { return $null }
  $walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
  $current = $Element
  for ($i = 0; $i -lt 64 -and $null -ne $current; $i++) {
    try {
      if ($current.Current.ControlType -eq [System.Windows.Automation.ControlType]::Window) {
        return $current
      }
      $current = $walker.GetParent($current)
    } catch {
      return $null
    }
  }
  return $null
}

function Test-WindowContainsSystemSettings($Window, [int[]]$ProcessIds) {
  if ($null -eq $Window -or $null -eq $ProcessIds -or $ProcessIds.Count -eq 0) {
    return $false
  }

  try {
    $windowPid = [int]$Window.Current.ProcessId
    if ($ProcessIds -contains $windowPid) {
      return $true
    }
  } catch {}

  foreach ($pidValue in $ProcessIds) {
    try {
      $pidCondition = New-Object System.Windows.Automation.PropertyCondition(
        [System.Windows.Automation.AutomationElement]::ProcessIdProperty,
        [int]$pidValue
      )
      $descendant = $Window.FindFirst(
        [System.Windows.Automation.TreeScope]::Descendants,
        $pidCondition
      )
      if ($null -ne $descendant) {
        return $true
      }
    } catch {}
  }

  return $false
}

function Get-SettingsAutomationRoot {
  $deadline = (Get-Date).AddSeconds(15)
  $desktop = [System.Windows.Automation.AutomationElement]::RootElement
  $windowCondition = New-Object System.Windows.Automation.PropertyCondition(
    [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
    [System.Windows.Automation.ControlType]::Window
  )
  $lastProcessCount = 0
  $lastTopLevelCount = 0

  do {
    $processIds = @(Get-SystemSettingsProcessIds)
    $lastProcessCount = $processIds.Count

    if ($processIds.Count -gt 0) {
      # First try the currently focused UI element and walk upward to its
      # containing top-level window. This avoids the fragile process main-window heuristic.
      try {
        $focused = [System.Windows.Automation.AutomationElement]::FocusedElement
        $focusedWindow = Get-WindowAncestor $focused
        if (Test-WindowContainsSystemSettings $focusedWindow $processIds) {
          return [pscustomobject]@{
            Element = $focusedWindow
            AcquisitionMethod = 'focused-ui-automation-window'
          }
        }
      } catch {}

      # Next search only the desktop's direct window children. Modern Settings can
      # be hosted in a top-level window whose process differs from SystemSettings,
      # so each window is also checked for a SystemSettings descendant.
      try {
        $windows = $desktop.FindAll(
          [System.Windows.Automation.TreeScope]::Children,
          $windowCondition
        )
        $lastTopLevelCount = $windows.Count
        foreach ($window in $windows) {
          if (Test-WindowContainsSystemSettings $window $processIds) {
            return [pscustomobject]@{
              Element = $window
              AcquisitionMethod = 'desktop-root-ui-automation-window'
            }
          }
        }
      } catch {}
    }

    Start-Sleep -Milliseconds 200
  } while ((Get-Date) -lt $deadline)

  throw "Windows Settings UI Automation root was not found in time. SystemSettings process count: $lastProcessCount; desktop top-level window count: $lastTopLevelCount."
}

function Collapse-Combo($Combo) {
  try {
    $pattern = Try-GetPattern $Combo ([System.Windows.Automation.ExpandCollapsePattern]::Pattern)
    if ($null -ne $pattern -and $pattern.Current.ExpandCollapseState -eq [System.Windows.Automation.ExpandCollapseState]::Expanded) {
      $pattern.Collapse()
    }
  } catch {}
}

function Close-SettingsAutomationRoot($Settings) {
  if ($null -eq $Settings -or $null -eq $Settings.Element) { return }
  try {
    $windowPattern = Try-GetPattern $Settings.Element ([System.Windows.Automation.WindowPattern]::Pattern)
    if ($null -ne $windowPattern) {
      $windowPattern.Close()
    }
  } catch {}
}

function Yield-SettingsAutomationRoot($Settings, [bool]$WasOpen) {
  if ($null -eq $Settings -or $null -eq $Settings.Element) { return 'not-found' }

  # During a native scaling acceptance run Windows Settings must never remain
  # on top of the application evidence. If Settings was already open before
  # this controller call, preserve it but minimize it. If this call opened it,
  # request Close first and fall back to minimizing the top-level UIA window.
  if (-not $WasOpen) {
    try {
      $windowPattern = Try-GetPattern $Settings.Element ([System.Windows.Automation.WindowPattern]::Pattern)
      if ($null -ne $windowPattern) {
        $windowPattern.Close()
        Start-Sleep -Milliseconds 250
        return 'close-requested'
      }
    } catch {}
  }

  try {
    $windowPattern = Try-GetPattern $Settings.Element ([System.Windows.Automation.WindowPattern]::Pattern)
    if ($null -ne $windowPattern) {
      $windowPattern.SetWindowVisualState([System.Windows.Automation.WindowVisualState]::Minimized)
      Start-Sleep -Milliseconds 250
      return 'minimized'
    }
  } catch {}

  # Modern Settings/XAML hosts do not always expose a usable WindowPattern even
  # when UI Automation successfully found the visible top-level window. Use the
  # UIA element's native HWND as a documented Win32 minimize fallback. This does
  # not alter DPI state; it only gets Settings out of the operator's evidence view.
  try {
    $nativeHandle = [int64]$Settings.Element.Current.NativeWindowHandle
    if ($nativeHandle -ne 0) {
      $hwnd = [IntPtr]$nativeHandle
      [void][RushSettingsWindowNative]::ShowWindowAsync($hwnd, 6) # SW_MINIMIZE
      Start-Sleep -Milliseconds 350
      if ([RushSettingsWindowNative]::IsIconic($hwnd) -or -not [RushSettingsWindowNative]::IsWindowVisible($hwnd)) {
        return 'native-minimized'
      }
    }
  } catch {}

  return 'yield-failed'
}

function Find-VisibleTargetInSubtree($Root, [string]$TargetRegex, $ItemCondition) {
  if ($null -eq $Root) { return $null }
  try {
    $items = $Root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $ItemCondition)
    foreach ($item in $items) {
      try {
        $name = [string]$item.Current.Name
        $offscreen = [bool]$item.Current.IsOffscreen
        if (-not $offscreen -and $name -match $TargetRegex) {
          return $item
        }
      } catch {}
    }
  } catch {}
  return $null
}

function Find-TargetScaleItem($SettingsElement, $Combo, [string]$TargetRegex, $ItemCondition) {
  # Prefer the expanded combo and Settings subtree. Modern XAML combo popups can
  # be hosted outside that logical subtree, so the fallback enumerates only the
  # desktop root's direct children and then searches each child subtree. It never
  # performs one unbounded descendants search from the desktop root.
  foreach ($root in @($Combo, $SettingsElement)) {
    $found = Find-VisibleTargetInSubtree $root $TargetRegex $ItemCondition
    if ($null -ne $found) { return $found }
  }

  try {
    $desktop = [System.Windows.Automation.AutomationElement]::RootElement
    $topLevel = $desktop.FindAll(
      [System.Windows.Automation.TreeScope]::Children,
      [System.Windows.Automation.Condition]::TrueCondition
    )
    foreach ($child in $topLevel) {
      $found = Find-VisibleTargetInSubtree $child $TargetRegex $ItemCondition
      if ($null -ne $found) { return $found }
    }
  } catch {}

  return $null
}

try {
  Add-Type -AssemblyName UIAutomationClient
  Add-Type -AssemblyName UIAutomationTypes

  $settingsWasOpen = @(Get-Process SystemSettings -ErrorAction SilentlyContinue).Count -gt 0
  Start-Process 'ms-settings:display' | Out-Null
  $settings = Get-SettingsAutomationRoot
  Start-Sleep -Milliseconds 900

  $comboCondition = New-Object System.Windows.Automation.PropertyCondition(
    [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
    [System.Windows.Automation.ControlType]::ComboBox
  )
  $itemCondition = New-Object System.Windows.Automation.PropertyCondition(
    [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
    [System.Windows.Automation.ControlType]::ListItem
  )

  $combos = $settings.Element.FindAll([System.Windows.Automation.TreeScope]::Descendants, $comboCondition)
  $targetRegex = '(?<!\d)' + [Regex]::Escape([string]$TargetPercent) + '\s*%(?!\d)'
  $matched = $null
  $matchedCombo = $null

  foreach ($combo in $combos) {
    $expand = Try-GetPattern $combo ([System.Windows.Automation.ExpandCollapsePattern]::Pattern)
    if ($null -eq $expand) { continue }
    try {
      if ($expand.Current.ExpandCollapseState -ne [System.Windows.Automation.ExpandCollapseState]::Expanded) {
        $expand.Expand()
        Start-Sleep -Milliseconds 400
      }
      $item = Find-TargetScaleItem $settings.Element $combo $targetRegex $itemCondition
      if ($null -ne $item) {
        $matched = $item
        $matchedCombo = $combo
        break
      }
      Collapse-Combo $combo
    } catch {
      Collapse-Combo $combo
    }
  }

  if ($null -eq $matched) {
    $disposition = Yield-SettingsAutomationRoot $settings $settingsWasOpen
    Emit-Result $false 'BLOCKED' "Windows Settings did not offer ${TargetPercent}% as a selectable scale on this display." '' $settings.AcquisitionMethod $disposition
    exit 3
  }

  $matchedName = [string]$matched.Current.Name
  if ($Action -eq 'Probe') {
    Collapse-Combo $matchedCombo
    $disposition = Yield-SettingsAutomationRoot $settings $settingsWasOpen
    Emit-Result $true 'AVAILABLE' "${TargetPercent}% is selectable on this display." $matchedName $settings.AcquisitionMethod $disposition
    exit 0
  }

  $selection = Try-GetPattern $matched ([System.Windows.Automation.SelectionItemPattern]::Pattern)
  if ($null -ne $selection) {
    $selection.Select()
  } else {
    $invoke = Try-GetPattern $matched ([System.Windows.Automation.InvokePattern]::Pattern)
    if ($null -eq $invoke) {
      Collapse-Combo $matchedCombo
      $disposition = Yield-SettingsAutomationRoot $settings $settingsWasOpen
      Emit-Result $false 'BLOCKED' "The ${TargetPercent}% Settings option was found but could not be selected through Windows UI Automation." $matchedName $settings.AcquisitionMethod $disposition
      exit 4
    }
    $invoke.Invoke()
  }

  Start-Sleep -Milliseconds 1000
  $disposition = Yield-SettingsAutomationRoot $settings $settingsWasOpen
  Emit-Result $true 'REQUESTED' "Windows Settings accepted the ${TargetPercent}% scale selection request." $matchedName $settings.AcquisitionMethod $disposition
  exit 0
} catch {
  try { Emit-Result $false 'ERROR' $_.Exception.Message } catch {}
  exit 2
}
