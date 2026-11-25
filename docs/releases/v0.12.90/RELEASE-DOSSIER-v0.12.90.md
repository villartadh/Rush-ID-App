# Rush ID Maker v0.12.90 Release Dossier

## Release identity and status

**Release:** v0.12.90  
**Name:** Foreground Verification Runtime + Settings Yield Hotfix  
**Status:** Engineering candidate - Windows foreground-visible scaling acceptance pending  
**Accepted baseline:** v0.12.84  
**Rollback baseline:** v0.12.80  
**Prior failed candidate:** v0.12.89  
**Protected production behavior reference:** v0.12.69 Final UI Freeze / confirmed physical-print behavior

## Executive summary

v0.12.90 addresses the foreground-visible scaling failure exposed by Windows Support-LDC session `LDC-20260929093644-6E36D4`. The requested 100% scale was accepted and independently verified, but LDC foreground proof timed out after 6500 ms. The gate correctly stopped before Rush ID Maker, 125%, or 150%, and Windows remained/restored at the original 100%.

The failure is narrower than the earlier v0.12.88 PowerShell `$PID` collision. In v0.12.89 the PID bug is fixed, but the foreground helper is still launched as a fresh PowerShell process that compiles Win32 bindings with `Add-Type`, then runs an in-script verification loop. The Node wrapper allowed only the inner timeout plus 3000 ms, so PowerShell startup/Add-Type overhead could consume the full process budget and be reported as a generic focus timeout. The run also recorded `settingsDisposition: yield-failed`, showing Windows Settings did not reliably minimize through UI Automation before LDC foreground proof.

v0.12.90 changes the method rather than weakening acceptance. The Electron owner process requests focus first, the helper verifies the exact native HWND without trying to take focus, a native focus request is retained only as an explicit fallback, the PowerShell process budget is materially larger than the in-script verification timeout, and the Settings UIA adapter gains a native `ShowWindowAsync(..., SW_MINIMIZE)` fallback for the exact discovered Settings HWND.

## Scope and protected contracts

Accepted source baseline remains v0.12.84. The three operator-UI differences introduced in v0.12.86 remain the only authorized production differences:

- `src/diagnostics/monitor.js`
- `src/renderer.js`
- `src/ui.css`

v0.12.90 introduces **zero new production `src/` changes**. It changes only LDC foreground/scaling infrastructure, tests, current release wiring and documentation.

Protected behavior remains unchanged:

- 4x6 physical page contract;
- 1800x1200 raster at 300 DPI;
- Actual Size / 100%;
- PDF/Windows printer handoff;
- photo processing and framing;
- package/layout logic;
- History/Reprint;
- backup/privacy behavior;
- Recent Activity deduplication;
- Print readiness layout.

## Problem statement and root cause

v0.12.89 Support-LDC session `LDC-20260929093644-6E36D4` reported:

- requested 100%: Windows Settings accepted the request;
- verified 100%: PASS;
- LDC foreground: FAIL;
- helper exit: `124`;
- error: `Timed out after 6500 ms.`;
- Rush ID Maker foreground: NOT RUN;
- 125% and 150%: NOT RUN;
- final Windows scale: still 100%;
- screenshots: none captured.

The scaling preflight also recorded `settingsDisposition: yield-failed` for some probes/requests.

Root causes addressed in v0.12.90:

1. **Verifier process budget:** a fresh PowerShell process performs startup and `Add-Type` before entering the requested foreground timeout. The outer Node process timeout was too close to the inner verification timeout and could kill the helper before structured evidence was emitted.
2. **Focus ownership:** the helper was asked to call `SetForegroundWindow` even though the owning Electron process had already requested focus. Windows restricts foreground activation; proof should first observe the owner-requested exact HWND and only use a native activation request as fallback.
3. **Settings yield robustness:** modern Settings/XAML hosts do not always expose a usable UIA `WindowPattern` for minimization. The already-discovered UIA native HWND can be safely minimized through documented Win32 `ShowWindowAsync`.

## Methods / implementation

1. Clone the exact distributed v0.12.89 source into v0.12.90; preserve v0.12.89 evidence unchanged.
2. Add `Verify` mode to `tools/ldc/foreground-window.ps1`; it polls `GetForegroundWindow` against the exact expected HWND but does not request foreground activation.
3. Keep `Focus` mode as fallback only.
4. Expand the Node-side PowerShell process budget to at least 15 seconds and at least 12 seconds beyond the requested in-script timeout.
5. Update LDC foreground flow: Electron `show` / `moveTop` / `focus` -> settle -> exact HWND Verify -> native Focus fallback only when Verify fails.
6. Apply the same owner-focus-first method to the Rush ID Maker scaling smoke window.
7. Add a native Settings minimize fallback using the UIA element's `NativeWindowHandle` and Win32 `ShowWindowAsync(..., SW_MINIMIZE)`; do not modify foreground-lock timeout or DPI registry values.
8. Add `foreground-verification-runtime-v0.12.90.test.js`.
9. Advance package/package-lock, current preflight, current Automatic Test Gate plan, dossier and release metadata to v0.12.90.
10. Run focused regression, preflight, full historical regression, LDC engineering gates, source hash verification, fresh extraction, then Windows acceptance.

## Installation, update, and rollback

Keep v0.12.84 untouched. Extract v0.12.90 into a new folder and run `START-RUSH-ID-MAKER.bat`. If the foreground-visible scaling gate fails, preserve the Support-LDC evidence and return to v0.12.84. No data migration or print-engine change is introduced.

## Operator manual

1. Launch v0.12.90 with `START-RUSH-ID-MAKER.bat`.
2. Run One-Click Automatic Test.
3. Run Test All & Restore.
4. At 100%, 125%, and 150%, Settings may appear only while selecting scale.
5. Settings must yield; then LDC must visibly foreground and be exact-HWND verified.
6. Rush ID Maker must then visibly foreground and be exact-HWND verified before screenshots/layout evidence.
7. Confirm original scale restoration.
8. Review Recent Activity deduplication and Print readiness layout.
9. Create Support Archive and return ZIP + checksum. A screen recording remains useful.

## Testing strategy and actual results

Required engineering checks:

- `npm run test:v0.12.90`;
- `npm run pilot:preflight`;
- `npm test`;
- production protection against accepted v0.12.84;
- targeted and full LDC engineering gates;
- exact source manifest/hash verification;
- fresh extraction;
- Windows One-Click UI/PDF;
- foreground-visible 100%/125%/150% scaling + verified restoration.

Focused v0.12.90 regression passed. Current preflight passed with 0 required failures and 4 expected non-Windows runtime/model advisories. The complete historical regression chain passed through v0.12.90.

Targeted LDC engineering session `LDC-20260929101602-21F731` and full engineering session `LDC-20260929101613-24D849` both completed with engineering phases PASS and overall `PENDING HUMAN`, because Windows-native UI/PDF/foreground-visible scaling cannot be proven on this host. Windows-native acceptance remains pending until the packaged candidate runs on the reference machine.

## Automatic Test Gate and Print-to-PDF evidence

The established Electron/Playwright journey and exact 6x4 Print-to-PDF proof remain unchanged. Internal window-content screenshots cannot substitute for foreground proof. Each scaling target requires exact foreground HWND evidence for LDC and Rush ID Maker before capture.

## Acceptance and remaining operator checks

Promote only if:

- One-Click UI/PDF gate passes;
- 100%, 125%, 150% Windows scaling is selected and verified;
- Settings yields before foreground evidence;
- LDC exact HWND foreground verification passes;
- Rush ID Maker exact HWND foreground verification passes;
- operator-visible dwell occurs;
- visual evidence shows no clipping/overlap;
- original scale restoration passes;
- support archive integrity/privacy passes.

## Privacy, diagnostics, and evidence handling

Operator UI remains plain-language. Full sanitized logs, HWND/process details, paths, hashes, traces and command output remain in protected support evidence. Visuals require operator privacy review before archival.

## Known issues and limitations

- v0.12.89 is not accepted because the scaling gate failed at 100% LDC foreground verification before Rush ID Maker or higher scale targets ran.
- Windows can legitimately deny foreground activation; v0.12.90 still FAILS rather than fabricating PASS.
- The native focus fallback does not modify Windows foreground-lock timeout and does not synthesize user input.
- Physical Epson output remains a separate hardware gate and is not re-required because no print-engine behavior changed.

## Recovery and support

Accepted recovery remains v0.12.84. Preserve v0.12.89 Support-LDC session `LDC-20260929093644-6E36D4` as root-cause evidence. Do not patch v0.12.89 in place.

## Traceability

| Requirement | Implementation | Verification |
| --- | --- | --- |
| FG90-01 | Owner Electron process requests focus before helper action | `display-scaling-runner.js`, `display-scale-smoke-runner.js` | `foreground-verification-runtime-v0.12.90.test.js` |
| FG90-02 | Exact HWND proof without activation side effect | `Verify` action in `foreground-window.ps1` | focused v0.12.90 test |
| FG90-03 | PowerShell startup cannot consume foreground verification budget | expanded process budget in `foreground-verifier.js` | focused v0.12.90 test |
| FG90-04 | Settings reliably yields when UIA WindowPattern minimize is unavailable | native HWND minimize fallback in `display-scale-uia.ps1` | focused v0.12.90 test + Windows gate |
| FG90-05 | Preserve PID collision repair | `$windowProcessId` | v0.12.89 historical test + v0.12.90 focused test |
| PROD90-01 | No new production behavior | accepted v0.12.84 protected manifest | scoped production protection |
| BOOT90-01 | Current release wiring | package/preflight/plan/dossier v0.12.90 | bootstrap sync test |

## IMRAD technical report

### Introduction

Foreground-visible scaling acceptance was added because internal screenshots can look correct while Windows Settings remains on top. v0.12.89 fixed the first scripting defect but then revealed that foreground verification itself could time out before returning structured proof.

### Methods

The v0.12.89 Support-LDC archive, gate JSON and scaling preflight were reconciled. Source inspection compared the Node process timeout, PowerShell in-script timeout, Electron focus requests and Settings-yield method. The repair keeps strict exact-HWND proof while changing focus ownership and timeout accounting.

### Results

The 100% Windows scale request and independent scale verification passed in v0.12.89. Failure occurred specifically at LDC foreground proof. No higher scale target or Rush ID Maker foreground evidence ran, and Windows stayed at the original 100%. v0.12.90 adds owner-focus-first proof, startup-safe helper budgeting and native Settings minimization fallback.

### Discussion

`SetForegroundWindow` is restricted by Windows and may be denied even when an application requests activation. A deterministic acceptance gate should therefore separate **request** from **proof**. The owner process is the natural first requester; an external helper is better used to observe the exact foreground HWND, with activation fallback explicitly recorded when required.

## Conclusions and recommendations

Do not promote v0.12.89. Validate v0.12.90 as the narrow foreground-runtime/yield hotfix. Promote only after exact packaged Windows evidence proves visible LDC and Rush ID Maker foreground states at all three scales and verified restoration.

## Checksums and evidence references

- v0.12.89 failed foreground-visible scaling session: `LDC-20260929093644-6E36D4`.
- v0.12.89 Support ZIP SHA-256: `1200f33d41c73675584b3bdacec293c311b8778326245da5e14db9d4eb6d2c46`.
- Failure text: `Timed out after 6500 ms.`
- Requested/verified scale before failure: 100%.
- Rush ID Maker foreground and 125%/150% targets: not run.
- v0.12.90 targeted engineering session: `LDC-20260929101602-21F731`.
- v0.12.90 full engineering session: `LDC-20260929101613-24D849`.
- v0.12.90 source/handoff checksums are generated only after final exact-byte packaging and fresh-extraction verification.
