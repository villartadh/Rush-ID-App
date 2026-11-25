# Rush ID Maker v0.12.107 - Deterministic WGC Recording Evidence Hotfix

**Status:** Candidate - Windows acceptance pending  
**Accepted baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**Production source scope:** no new `src/` changes relative to v0.12.106; cumulative authorized paths remain `src/index.html` and `src/ui.css`.

## Abstract

v0.12.107 corrects a Windows display-scaling evidence defect found in v0.12.106. Exact-HWND Microsoft UI Automation was successful on Windows, but the adapter rejected a valid WinApp still screenshot because it expected a `mode` field that the WinApp CLI 0.7.0 screenshot JSON did not provide. The corrected design uses a bounded exact-HWND WinApp recording with frame artifacts. Recording explicitly reports capture mode; acceptance requires `wgc`. This preserves real 100%, 125%, and 150% Windows scaling while removing an unsupported assumption from the evidence parser. No production photo, layout, print, History/Reprint, or persistence behavior changes.

## Introduction

The v0.12.106 One-Click Windows session `LDC-20261002031413-993A98` passed all six phases. Its separate Display Scaling session `LDC-20261002031527-38EF24` reached 100% scaling, verified the LDC exact HWND through Microsoft UI Automation, and successfully wrote a native PNG. The adapter then returned `WGC_REQUIRED` because `ui screenshot --json` had no `mode` field.

Version-tagged WinApp CLI 0.7.0 documentation distinguishes screenshot output from recording capture-mode output. The recording path documents `mode` and a fail-closed WGC-unavailable behavior. v0.12.107 aligns the LDC with that proven contract.

## Methods

1. Preserve the real Windows Settings UI Automation scale controller and restoration guardian.
2. Preserve exact-HWND UI Automation inspection.
3. Replace acceptance-critical `ui screenshot` backend-mode inference with `ui record -w <HWND>`.
4. Bound recording to one second, use 2 fps, `--frames`, and `--max-edge 4096`.
5. Require recording JSON `mode === "wgc"`.
6. Recover a frame artifact and copy it to the normal visual-evidence image path.
7. Reject absent/non-WGC mode and missing frame artifacts.
8. Preserve the Step 3 `frame-package-preset-management` fixture and secondary Print-readiness fixture.
9. Preserve production source protection against accepted v0.12.101.

Release-specific regressions: `SCALE-107-001` verifies exact-HWND recording and explicit WGC mode; `SCALE-107-002` protects against reintroducing screenshot JSON mode inference; `SCALE-107-003` rejects non-WGC fallback evidence.

## Results

Engineering validation is complete on the frozen candidate prior to Windows acceptance.

- Preflight: PASS with 0 required failures; non-Windows dependency/model checks remain advisory only.
- Release-specific v0.12.107 suite: PASS.
- Full historical/current regression: PASS, 140/140 package test groups.
- Targeted LDC engineering session `LDC-20261002033504-3C446E`: 59/59 command results PASS. SETUP, REGRESSION, UI_AUTOMATION contract, CLEANUP, and REPORT are PASS; native Windows PDF proof remains PENDING on the non-Windows engineering host.
- Full LDC engineering session `LDC-20261002033515-4FEB6B`: 60/60 command results PASS, including FULL_REGRESSION PASS. Native Windows UI/PDF phases are NOT APPLICABLE on the engineering host.
- Protected production source: PASS against accepted v0.12.101; 63 expected/actual files, 61 unchanged, exactly two authorized carried-forward Step 3 UI paths (`src/index.html`, `src/ui.css`), 0 failures.
- Windows acceptance remains pending and requires both the standard One-Click gate and the separate 100%/125%/150% display-scaling gate using exact-HWND UI Automation plus explicit `mode: wgc` recording evidence.

## Discussion

The v0.12.106 failure was an evidence-parser false negative, not a DPI-switching, UI Automation, foreground, or Rush ID Maker production failure. v0.12.107 uses the command whose documented result actually exposes capture mode. This strengthens rather than weakens acceptance because WGC becomes directly machine-verifiable and the recording path does not silently downgrade when WGC is unavailable.

## Windows Acceptance Contract

Two separate evidence sessions are required.

### A. One-Click Automatic Test Gate

Require SETUP, REGRESSION, UI_AUTOMATION, PDF_PRINT, CLEANUP, and REPORT all PASS. Require `AUTO-RPR-001` and `AUTO-PDF-001` PASS.

### B. Display Scaling Test All & Restore

At 100%, 125%, and 150% require:
- actual Windows scale verification PASS;
- exact-HWND UI Automation PASS for LDC and Rush ID Maker;
- native recording result `mode: wgc`;
- frame artifacts present;
- Step 3 fixture clean with no clipping, overlap, or horizontal overflow;
- secondary Print-readiness fixture clean;
- original Windows scale restored.

Foreground ownership is not an acceptance requirement. PrintWindow or screen capture cannot satisfy the primary native evidence contract.

## Conclusion

v0.12.107 has passed engineering regression and source-protection gates. Promotion remains blocked until both required Windows evidence sessions pass on the exact packaged candidate.

## Recommendations

After acceptance, return to the documented UI-debt roadmap: Settings/Admin density and operator hierarchy. Do not open CRM, pricing/cashier, or reporting scope in this release.

A new physical Epson print is not required because production layout and print sources are unchanged.
