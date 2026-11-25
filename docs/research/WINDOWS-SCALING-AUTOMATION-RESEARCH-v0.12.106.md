# Windows Display-Scaling Automation Research - v0.12.106

## Scope
This research addresses only Rush ID Maker's automatic Windows display-scaling evidence path. It does not change photo, layout, print, History/Reprint, or customer-data behavior.

## Proven sources reviewed

1. Microsoft UI Automation is the Windows automation framework for programmatic access to desktop UI and is explicitly intended for automated testing.
   - https://learn.microsoft.com/en-us/windows/win32/winauto/ui-automation-specification
   - https://learn.microsoft.com/windows/win32/winauto/entry-uiauto-win32

2. Microsoft Windows App Development CLI (`winapp`) supports Electron projects and can be installed by WinGet. v0.7.0 is pinned for this release.
   - https://learn.microsoft.com/en-us/windows/apps/dev-tools/winapp-cli/
   - https://learn.microsoft.com/en-us/windows/apps/dev-tools/winapp-cli/guides/electron-setup

3. `winapp ui` supports stable exact-HWND targeting with `-w`, UI inspection, element automation, and native screenshots. Its default screenshot path uses Windows.Graphics.Capture (WGC), which captures the DWM-composited window surface even when another window occludes it.
   - https://learn.microsoft.com/en-us/windows/apps/dev-tools/winapp-cli/ui-automation

4. Appium's current Windows-driver documentation warns that the Microsoft WinAppDriver server has not been maintained since 2022. It was therefore not selected for new acceptance-critical infrastructure.
   - https://appium.io/docs/en/latest/ecosystem/drivers/

5. FlaUI remains an active .NET UI Automation wrapper and is retained as a future fallback option if WinApp CLI proves unsuitable. It is not part of the v0.12.106 acceptance path.
   - https://github.com/FlaUI/FlaUI

## Decision
Use a hybrid adapter:

- keep the existing real Windows Settings scale controller because it has already demonstrated reliable 100/125/150% selection and restoration;
- keep Playwright/Electron for deterministic DOM fixture preparation and layout metrics;
- use Microsoft WinApp CLI exact-HWND UI Automation to prove the real native LDC and Rush ID Maker windows exist;
- use WinApp's Windows.Graphics.Capture path for native screenshot evidence;
- do not make foreground state an acceptance requirement for native screenshots;
- reject non-WGC capture mode for the primary scaling evidence;
- preserve the historical Print-readiness scaling fixture as secondary evidence.

## Why this replaces the previous approach
The v0.12.105 Windows scaling session `LDC-20261002014813-B9D3AD` showed the custom PowerShell exact-HWND verifier could still hit its 45-second outer process budget before returning a structured Windows result. Increasing that timeout further would not address the architectural fragility. v0.12.106 instead removes that PowerShell foreground verifier from the acceptance-critical scaling path.

## Risk controls
- WinApp CLI is public preview, so the bootstrap pins version 0.7.0 rather than silently taking latest.
- v0.12.106 has a direct runtime adapter regression for exact-HWND conversion, UI inspection, WGC capture, and rejection of PrintWindow fallback.
- Production `src/` remains protected against accepted v0.12.101. No new production changes are authorized.
- Windows acceptance still uses real 100%, 125%, and 150% display scales and restores the original scale.
