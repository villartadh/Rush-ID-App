# Rush ID Maker v0.12.112 - Rejection Record

**Status:** REJECTED / NOT ACCEPTED
**Accepted baseline remains:** v0.12.101
**Exact tested Source Candidate SHA-256:** `1609cd8389acf7395fb1da7a47547455b113fce6edc6fa33f6afe3d607e14dfe`

## Windows evidence

### One-Click Automatic Test Gate
Session: `LDC-20261003230714-C13998`

- SETUP: PASS
- REGRESSION: FAIL
- UI_AUTOMATION: PASS (29/29 mapped Playwright/Electron steps)
- PDF_PRINT: PASS
- CLEANUP: PASS
- REPORT: PASS

The gate registry referenced `tests/display-scaling-step4-diagnostic-coherence-v0.12.112.test.js`, but that file was absent from the packaged Source Candidate. Node failed with `MODULE_NOT_FOUND`. This is a packaging/registry consistency defect.

### Display Scaling Test All & Restore
Session: `LDC-20261003230823-5F3905`

The 100% target was requested and verified successfully. Exact-HWND Microsoft WinApp UI Automation succeeded. The secondary Step 4 fixture then failed at `locator('#quantity').fill('6')` because `#quantity` existed but was not visible. Loading the synthetic photo through `#file` legitimately moved authoritative workflow state away from Step 3; the fixture did not re-enter Step 3 before package controls. The run stopped at 100%; 125% and 150% were not executed. Original 100% scale restoration passed.

## Decision
v0.12.112 is not promoted. These are acceptance-harness defects, not evidence of a production PrintEngine/LayoutEngine regression. v0.12.101 remains the accepted immutable baseline.
