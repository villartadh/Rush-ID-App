# Rush ID Maker v0.12.106 - Windows UI Automation + WGC Scaling Adapter

**Status:** ENGINEERING CANDIDATE  
**Accepted baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**Production source changes newly authorized by v0.12.106:** 0  
**Cumulative carried-forward authorized production paths:** `src/index.html`, `src/ui.css`

## Abstract
v0.12.106 replaces the fragile foreground-dependent portion of Rush ID Maker's Windows 100/125/150% display-scaling acceptance test with Microsoft WinApp CLI exact-HWND Windows UI Automation and Windows.Graphics.Capture (WGC). The existing Windows Settings scale controller, independent DPI/DPR verification, Step 3 Frame & Package fixture, secondary Print-readiness fixture, restoration guardian, Playwright application checks, and protected production-source contract are retained. Foreground state is not required for native screenshot acceptance because WGC captures the DWM-composited window surface even when occluded. This release changes LDC/test/release-control tooling only; no new production `src/` file changes are authorized. Engineering and Windows acceptance results are recorded below as evidence becomes available.

## Introduction
The automatic display test had accumulated repeated failures in the custom foreground-verification path. v0.12.103 fixed stale scaling metadata and fixture targeting, v0.12.104 fixed a missing baseline-loader import, and v0.12.105 increased PowerShell helper budgets. The Windows v0.12.105 scaling session still timed out at the 45-second helper-process limit before returning a structured foreground result. The product UI was not shown to be defective; the evidence mechanism was.

Microsoft UI Automation is designed for Windows automated testing. Microsoft WinApp CLI supports Electron applications, stable exact HWND targeting, native UI inspection, and Windows.Graphics.Capture screenshots. The research basis is recorded in `docs/research/WINDOWS-SCALING-AUTOMATION-RESEARCH-v0.12.106.md`.

## Methods
The implementation follows a narrow adapter pattern:

1. Preserve the proven real Windows Settings 100/125/150% scale-selection and restore controller.
2. Preserve Playwright/Electron for deterministic Step 3 fixture preparation and DOM/layout measurements.
3. Obtain the exact Electron native HWND.
4. Verify that exact HWND using Microsoft WinApp CLI UI Automation.
5. Capture LDC and Rush ID Maker using `winapp ui screenshot -w <HWND>` with JSON evidence.
6. Require capture mode `wgc` for the primary acceptance artifact.
7. Treat foreground focus as operator convenience only; foreground state is not required for WGC evidence acceptance.
8. Preserve `frame-package-preset-management` as the primary changed-UI fixture and `print-readiness-ready-state` as secondary historical protection.
9. Provision pinned Microsoft WinApp CLI 0.7.0 through the one-click Windows bootstrap when missing.
10. Protect all 63 production source files against accepted v0.12.101; no additional production source change is authorized by v0.12.106.

Release-specific regression IDs:
- `SCALE-106-001` - exact-HWND Microsoft UI Automation inspection + WGC capture.
- `SCALE-106-002` - scaling acceptance path has no PowerShell foreground-verifier dependency.
- `SCALE-106-003` - one-click bootstrap provisions pinned Microsoft WinApp CLI 0.7.0.

## Results
- Preflight: PASS, 0 required failures, 5 expected non-Windows advisories (including Windows-only WinApp CLI availability).
- Release-specific suite: PASS; registry contains 49 required IDs and 9 release-specific commands.
- Full historical/current regression: PASS, 139/139 package test groups.
- Targeted LDC engineering session `LDC-20261002022000-096B41`: PENDING HUMAN; 58/58 command results PASS; SETUP/REGRESSION/UI_AUTOMATION/CLEANUP/REPORT PASS; PDF_PRINT remains Windows-only.
- Full LDC engineering session `LDC-20261002022010-97AA38`: PENDING HUMAN; 59/59 command results PASS; FULL_REGRESSION PASS (139/139); native Windows UI/PDF/scaling acceptance remains external.
- Protected production source: PASS against accepted v0.12.101; 63 expected/actual, 61 unchanged, exactly 2 carried-forward authorized Step 3 UI files (`src/index.html`, `src/ui.css`), 0 failures.

The expected Windows scaling evidence contract is:
- real 100%, 125%, and 150% scales;
- exact LDC and Rush ID Maker HWND verification through Microsoft UI Automation;
- WGC native screenshots at every scale;
- Step 3 package/preset hierarchy without clipping, overlap, or horizontal overflow;
- secondary Print-readiness fixture clean;
- original scale restored.

## Discussion
This design removes the repeated cold-start/Add-Type/SetForegroundWindow helper process from the acceptance-critical screenshot path rather than extending its timeout again. It also separates two concerns that had become conflated: whether the exact Windows application exists, and whether it happens to own the foreground at the instant evidence is captured. Exact HWND identity plus WGC is a stronger fit for deterministic screenshot evidence because WGC is specifically designed to capture the native composited surface even when occluded.

WinApp CLI is currently public preview, so v0.12.106 pins 0.7.0 and validates the command contract through release-specific tests. FlaUI/UIA3 remains a possible future fallback but is intentionally not mixed into this release.

## Conclusion
v0.12.106 replaces the unstable PowerShell foreground-proof scaling architecture with Microsoft UI Automation + Windows.Graphics.Capture while preserving real Windows DPI testing and the accepted production application behavior.

## Recommendations
- Require both the standard One-Click gate and the corrected Windows scaling gate before promotion.
- Do not accept PrintWindow fallback for the primary native scaling screenshots; require WGC.
- Keep the Windows Settings scale controller and restoration guardian until evidence demonstrates a reason to replace them.
- After this Step 3/scaling release is accepted, resume the documented roadmap at Settings/Admin density rather than opening CRM/pricing/reporting scope.

## Physical print disposition
A new physical Epson print is not required. v0.12.106 does not change layout-engine, raster, print-engine, or printer-handoff production source.

## Acceptance checklist
- [x] Preflight PASS with zero required failures.
- [x] Release-specific suite PASS.
- [x] Full historical/current regression PASS.
- [x] Targeted and full engineering LDC gates PASS/PENDING HUMAN only for Windows-native cells.
- [ ] Standard Windows One-Click gate: all six phases PASS.
- [ ] Windows scaling gate: 100/125/150% PASS and original scale restored.
- [ ] WinApp exact-HWND inspection PASS at every scale.
- [ ] WGC mode confirmed for native LDC/Rush ID Maker screenshots.
- [ ] Step 3 primary fixture and Print-readiness secondary fixture visually approved.
