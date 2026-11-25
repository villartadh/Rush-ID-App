# Rush ID Maker v0.12.110 — Rejection Record

**Status:** REJECTED / NOT ACCEPTED  
**Windows full gate session:** `LDC-20261002134404-4F3D41`  
**Windows scaling/support session:** `LDC-20261002134504-04F760`  
**Support ZIP SHA-256:** `f8313fd40e2a0c7a7d3e79071c27aed0018159506163edb0b55be4b5292ff20b`

## Verified positives

- Support ZIP hash matched its sidecar and ZIP CRC passed.
- 57/57 manifest-listed evidence files independently matched byte size and SHA-256.
- Full One-Click gate reported SETUP/REGRESSION/UI_AUTOMATION/PDF_PRINT/CLEANUP/REPORT PASS.
- Playwright Electron journey passed 29/29.
- Print-to-PDF proof passed at 1800 × 1200 px, 300 DPI, one exact 6 × 4 inch page.
- 100%, 125%, and 150% scaling matched DPR 1.00/1.25/1.50 with exact-HWND UI Automation and WGC evidence.
- Primary `frame-package-preset-management` and secondary `print-readiness-ready-state` reported zero geometric layout issues.
- Original Windows scale restoration passed.

## Acceptance blocker

The secondary `print-readiness-ready-state` screenshot was not a coherent real ready state. At all three scales the fixture overwrote the visible Print-readiness DOM to say `Ready to print`, while the operator Diagnostic Monitor simultaneously showed `Action needed — Rush ID Maker encountered a problem.` Source inspection proved why: `enterWorkflowStep(4)` correctly ran production `renderPrintPreview()` before the fixture had a photo/package, logged an ERROR for missing photo/layout, and the fixture then manually replaced `printSummary`, `printValidation`, and `printReadyIcon` without correcting application state.

This is a scaling-fixture state-preparation/evidence-validity defect, not a production PrintEngine/LayoutEngine failure.

## Required successor behavior

Prepare a genuine printable job before Step 4 using existing app UI/state transitions, require production-generated `Ready to print` output, require operator status `Ready`, and fail if fixture preparation creates any new operator ERROR row. Do not suppress diagnostics and do not modify production print/layout behavior.
