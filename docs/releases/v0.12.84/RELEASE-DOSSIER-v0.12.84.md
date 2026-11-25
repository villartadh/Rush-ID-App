# Rush ID Maker v0.12.84 Release Dossier

## Release identity and status

**Release:** v0.12.84  
**Title:** Windows Settings UIA Discovery + Restore Truthfulness Hotfix  
**State:** Candidate - engineering hotfix; native Windows scaling acceptance pending  
**Accepted baseline:** v0.12.80  
**Previous candidate:** v0.12.83 - failed native scaling controller before any scale target ran  
**Rollback baseline:** v0.12.79  
**Frozen UI / physical-print behavior reference:** v0.12.69

This dossier is the single authoritative release-specific record for v0.12.84. Historical release records remain under their versioned folders.

## Executive summary

The first v0.12.83 native Windows Display Scaling session (`LDC-20260929024206-8537B2`) failed before 100%, 125%, or 150% target execution. The captured report showed the original display at 100% / scale factor 1.0, an empty `targetResults` array, and a Settings controller error: Windows Settings did not expose the expected automation window in time. The final restore command also failed for the same acquisition reason even though the observed display had never left the original 100% state.

v0.12.84 is a narrow LDC/tooling hotfix. It replaces the fragile dependency on `SystemSettings.exe.MainWindowHandle` with Microsoft UI Automation discovery from the desktop root and focused-element ancestry. Candidate windows are validated by `SystemSettings` process ownership or hosted descendants. The scale list-item search is also broadened to tolerate modern XAML combo popups that can be hosted outside the Settings logical subtree.

Restoration reporting is corrected as well. Before requesting a restore change, the LDC now compares the independently observed display scale with the saved original percentage. If they already match, restore is recorded as PASS using `ALREADY_AT_TARGET` / `NOT_NEEDED`; Windows Settings is not opened unnecessarily. If they do not match, the existing Settings request and independent verification still run.

No production photo, layout, raster, print, backup, history, privacy, or customer-data behavior changes in v0.12.84.

## Scope and protected contracts

The accepted production baseline remains v0.12.80. The same four App Status production files carried from v0.12.82/v0.12.83 remain the only authorized production-source differences:

- `src/diagnostics/monitor.js`
- `src/index.html`
- `src/main.js`
- `src/ui.css`

v0.12.84 itself changes LDC/tooling/tests/docs only.

Protected contracts:

- 4x6 raster geometry and Print-to-PDF proof remain unchanged.
- Physical Epson output is not inferred from PDF or display-scaling results.
- The normal LDC view remains plain-language/operator-oriented.
- Raw commands, process details, UI Automation internals, paths, and hashes remain background evidence.
- No undocumented DPI registry writes are permitted.
- Accepted v0.12.80 and rollback v0.12.79 are never edited in place.

## Problem statement and root cause

### Observed v0.12.83 Windows evidence

The Windows support archive for session `LDC-20260929024206-8537B2` recorded:

- test kind `WINDOWS_DISPLAY_SCALING`;
- original scale 100%, scale factor 1.0;
- overall status FAIL;
- no target results;
- zero captured scaling screenshots;
- restore status FAIL;
- controller detail: `Windows Settings did not expose an automation window in time.`;
- support privacy status PASS.

Because no target result was recorded and the original snapshot remained 100%, the evidence does not show that Windows ever changed away from the operator's starting scale.

### Root cause

The v0.12.83 PowerShell controller searched for `SystemSettings` processes whose `MainWindowHandle` was nonzero, then created a UI Automation element from that handle. `Process.MainWindowHandle` is a heuristic and can legitimately be zero or not represent the visible hosted Settings window. Modern Windows Settings can also be hosted in a top-level window whose process differs from the `SystemSettings` content process.

The v0.12.83 restore report compounded the problem by always attempting another Settings UI action in `finally`. When the initial preflight failed before any scale change, the restore request failed for the same window-discovery reason and was reported as restore FAIL even though the observed display was already at the original scale.

## Methods / implementation

### Windows Settings discovery

`tools/ldc/display-scale-uia.ps1` now:

1. launches the documented `ms-settings:display` URI;
2. obtains the Microsoft UI Automation desktop root;
3. checks the focused UI element and walks upward to a top-level Window;
4. enumerates direct top-level desktop Window elements;
5. validates candidate windows using a `SystemSettings` process ID either on the window itself or within hosted descendants;
6. avoids any dependency on `Process.MainWindowHandle`;
7. searches scale list items under the combo, Settings subtree, and visible desktop UIA tree to tolerate modern XAML popup hosting;
8. continues to return BLOCKED/ERROR instead of writing registry DPI values when safe UI automation is unavailable.

### Truthful original-scale restoration

`tools/ldc/lib/display-scale-controller.js` adds `restoreScale()`:

- independently reads the current Electron primary-display scale;
- if current scale already matches the saved original within tolerance, returns PASS as `ALREADY_AT_TARGET` without launching Settings;
- otherwise requests the saved percentage through the Windows Settings UI Automation adapter;
- independently waits for Electron/Windows display telemetry to verify the requested percentage;
- returns a distinct request or verification failure when restoration cannot be proven.

The display-scaling runner records `restoreMethod` in the final gate report so support evidence distinguishes an actual restore change from an already-restored state.

### Recovery guardian

The independent recovery guardian remains unchanged in purpose. It retains the saved original percentage and requests restoration if the LDC terminates after a guarded scaling session has begun. Startup recovery remains a second verification path.

## Installation, update, and rollback

1. Keep accepted v0.12.80 intact.
2. Extract the v0.12.84 source ZIP into a new folder.
3. Double-click `START-RUSH-ID-MAKER.bat`.
4. Confirm Candidate v0.12.84 and Accepted baseline v0.12.80.
5. Run **Run One-Click Automatic Test** first.
6. Run **Automatic 100% / 125% / 150% test -> Test All & Restore**.
7. Do not manually alter display scaling while the controlled scaling test is active.
8. Confirm Current Windows Scale returns to the starting value.
9. Review visual evidence locally and create a Support Archive.

If v0.12.84 fails the native gate, preserve the evidence and return operational use to v0.12.80. Do not patch the distributed v0.12.84 archive in place.

## Operator manual

The visible scaling controls remain:

- **Test 100%**
- **Test 125%**
- **Test 150%**
- **Test All & Restore**
- **Cancel Scaling Test**
- **Restore Original Scale**

Expected Test All sequence:

`save original -> preflight -> 100% -> LDC/App Status evidence -> 125% -> evidence -> 150% -> evidence -> restore original -> verify -> report`

If the original scale is already active when restoration begins, the LDC should report that restoration is already satisfied, not present a failure.

## Testing strategy and actual results

### v0.12.83 native failure evidence

- Session: `LDC-20260929024206-8537B2`
- Gate: Windows Display Scaling
- Result: FAIL
- Target results: none
- Original display telemetry: 100% / scale factor 1.0 / 1920x1080
- Root failure: Settings automation window acquisition timeout
- Scale screenshots: none
- Privacy scan: PASS
- Interpretation: controller discovery failed before target execution; native 100/125/150 acceptance remained untested.

### v0.12.84 focused engineering verification

Completed source-level results:

- desktop-root/focused-window UI Automation discovery contract: PASS;
- no `Process.MainWindowHandle` call dependency: PASS;
- no undocumented DPI registry writes: PASS;
- scale popup item search contract: PASS;
- restore `ALREADY_AT_TARGET` path without launching Settings: PASS;
- actual restore request + independent verification path: PASS;
- existing v0.12.83 scaling UI/guardian contracts: PASS;
- LDC current-release UI contract: PASS;
- v0.12.80 protected production source scope: PASS (59 unchanged + 4 authorized App Status files);
- pilot/LDC preflight: PASS with 0 required failures and 4 expected non-Windows environment advisories;
- complete historical `npm test` regression through v0.12.84: PASS;
- targeted LDC gate `LDC-20260929030251-4037AB`: PENDING HUMAN with executable engineering phases PASS;
- full LDC gate `LDC-20260929030252-9CE934`: SETUP PASS, REGRESSION PASS, FULL_REGRESSION PASS, CLEANUP PASS, REPORT PASS; native UI_AUTOMATION and PDF_PRINT correctly NOT APPLICABLE on this non-Windows engineering host.

Native Windows behavior remains pending until the exact packaged candidate runs on the reference Windows 11 machine.

## Automatic Test Gate and Print-to-PDF evidence

The ordinary Playwright/Electron Automatic Test Gate and exact one-page 6x4-inch Print-to-PDF proof remain separate from the scaling controller. v0.12.84 does not change print geometry.

The ordinary gate must still prove:

- UI journey;
- Settings/Backup contracts;
- operator-friendly Diagnostic Monitor;
- narrow-viewport behavior;
- Print-to-PDF 6x4 MediaBox proof;
- cleanup/report phases.

The scaling gate must separately prove the real Windows percentages and per-scale App Status/LDC layout evidence.

## Acceptance and remaining operator checks

v0.12.84 requires:

1. Standard One-Click Automatic Test with Windows UI_AUTOMATION PASS and PDF_PRINT PASS.
2. Display Scaling **Test All & Restore** with:
   - 100% verified;
   - 125% verified;
   - 150% verified;
   - LDC status surface PASS at each scale;
   - Rush ID Maker App Status PASS at each scale;
   - original scale restoration PASS, including truthful `ALREADY_AT_TARGET` when appropriate.
3. Local visual/privacy review of captured screenshots.
4. Support archive integrity/privacy PASS.
5. Release owner acceptance of the exact v0.12.84 artifact.

Physical Epson + USB-camera validation remains deferred because this hotfix changes only LDC/test infrastructure.

## Privacy, diagnostics, and evidence handling

Technical UI Automation discovery details remain support/developer evidence and are not shown in the ordinary operator monitor. The controller does not capture typed customer data or clipboard content. Scaling screenshots remain visual evidence and require operator review before support-archive approval.

The support archive should preserve enough structured controller detail to distinguish:

- Settings root discovery failure;
- unavailable scale percentage;
- selection failure;
- Windows scale verification timeout;
- LDC/App layout failure;
- application smoke failure;
- restore request failure;
- restore verification failure;
- already-restored original setting.

## Known issues and limitations

- Windows Settings UI Automation is still an external OS accessibility surface and can change in future Windows builds.
- A requested percentage may be unavailable at a particular monitor/resolution and must be BLOCKED rather than simulated as native PASS.
- If Windows Settings cannot be safely identified, the controller fails closed; it does not fall back to registry DPI writes.
- The independent guardian can request restoration after LDC termination, but final confirmation still requires observable display telemetry or operator review.
- Display scaling PASS is not physical printer PASS.

## Recovery and support

If a future scaling run reports a restore problem:

1. Check **Current Windows Scale** against the recorded original.
2. If they already match, v0.12.84 should record restore PASS automatically.
3. If they differ, click **Restore Original Scale**.
4. If restoration still cannot be verified, manually open Windows Settings -> System -> Display and restore the original percentage.
5. Do not begin another scaling run until the original setting is verified.
6. Preserve the session Support ZIP for diagnosis.

## Traceability

| ID | Requirement | Implementation | Verification | Acceptance evidence |
| --- | --- | --- | --- | --- |
| SCALE-01 | Discover modern Windows Settings safely | `display-scale-uia.ps1` desktop-root/focused discovery | `display-scale-uia-discovery-v0.12.84.test.js` | Controller acquisition method in Windows support evidence |
| SCALE-02 | Test real Windows 100/125/150% scaling | existing scale controller + Settings UIA | v0.12.83 + v0.12.84 controller contracts | Per-scale Windows telemetry |
| SCALE-03 | Restore operator's starting scale truthfully | `restoreScale()` + recovery guardian | `display-scale-restore-truth-v0.12.84.test.js` | restore PASS + method |
| SCALE-04 | Validate LDC operator surface | existing per-scale capture | runner contract | LDC JSON + screenshot at each scale |
| SCALE-05 | Validate Rush ID Maker App Status | existing isolated smoke runner | runner contract | App JSON + screenshot at each scale |
| SCALE-06 | Prohibit undocumented DPI registry writes | Settings UI Automation adapter | static source assertion | controller test PASS |
| SCALE-07 | Preserve production behavior | accepted v0.12.80 protected manifest | `scoped-production-protection-v0.12.84.test.js` | 59 unchanged + 4 authorized App Status paths |
| AUTO-01 | Preserve normal Automatic Test Gate | existing LDC/Playwright architecture | historical/current gate tests | Windows support evidence |
| PDF-01 | Preserve print proof | existing Print-to-PDF phase | historical/current print tests | exact one-page 6x4 PDF proof |

## IMRAD technical report

### Introduction

The project needed repeatable native display-scaling acceptance without requiring the operator to manually move Windows through 100%, 125%, and 150%. v0.12.83 implemented the first guarded workflow but its first Windows run exposed a dependency on a non-guaranteed process main-window handle.

### Methods

The failed structured support report was inspected to separate display-state failure from controller-acquisition failure. The Windows adapter was redesigned around Microsoft UI Automation's desktop root, focused element, top-level Window controls, and process-ID validation. Restore behavior was refactored into a testable helper that first evaluates the observed current scale.

### Results

The v0.12.83 support report proves that no target scale completed and that the original snapshot was still 100%. v0.12.84 source-level tests prove the new UIA discovery contract, prohibition of registry writes, truthful already-restored PASS path, actual restore-verification path, and preservation of existing scaling/UI contracts. Native Windows success is not claimed until the packaged candidate is run.

### Discussion

The hotfix addresses the observed root cause rather than weakening the acceptance criteria. It also improves evidentiary accuracy: restoration status now reflects the actual observed display state instead of merely the success or failure of a redundant Settings command. The remaining uncertainty is the behavior of the modern Settings accessibility tree on the reference Windows machine, which requires another controlled run.

## Conclusions and recommendations

v0.12.84 should replace v0.12.83 as the current scaling candidate after packaging checks pass. v0.12.80 remains the accepted baseline. Promotion of v0.12.84 requires a successful Windows One-Click Automatic Test plus native 100/125/150 Test All & Restore evidence with reviewed screenshots and a clean support archive.

## Checksums and evidence references

Failed v0.12.83 Windows support archive SHA-256:

`edd80c9a25d2331eb3cbe70b64b2dfbcfee3eb806d4b1b1a658eb20ac6d81715`

Final v0.12.84 source/handoff checksums are generated only after current source manifest, dossier PDF, package verification, and fresh-extraction verification complete.

External design references:

- Microsoft Learn: UI Automation root element and finding application windows from the desktop.
- Microsoft Learn: `Process.MainWindowHandle` can be zero and is not a guaranteed acquisition method.
- Microsoft Learn: `ms-settings:` URI scheme for launching Windows Settings.
