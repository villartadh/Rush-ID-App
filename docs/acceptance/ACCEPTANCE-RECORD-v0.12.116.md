# Acceptance Record - Rush ID Maker v0.12.116

**Status:** ACCEPTED / IMMUTABLE  
**Accepted:** 2026-10-04  
**Release:** v0.12.116 - Settings/Admin Density + Operator Hierarchy

## Windows evidence

- One-Click session `LDC-20261004125604-A79045`: READY FOR ACCEPTANCE; SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS; 75/75 registered commands PASS; Playwright/Electron 32/32 PASS.
- One-Click support SHA-256: `6a0a7a03f1129d0130b4e1e7975c29f8b81731b581d36eefdb2e1261856c9a81`; internal support manifest 1,273/1,273 evidence files verified.
- Display-scaling session `LDC-20261004125736-631068`: 100% / 125% / 150% PASS with DPR 1 / 1.25 / 1.5, exact-HWND Microsoft WinApp UI Automation, WGC evidence, and original 100% restoration.
- Display-scaling support SHA-256: `5e7c9df2d02b2f7740cc556ff6cb7db5be8d4e99d713cef6fe83507fda3e9542`; internal support manifest 72/72 evidence files verified.
- Primary `frame-package-preset-management`, secondary `print-readiness-ready-state`, and tertiary `settings-admin-operator-hierarchy` fixtures: 0 issues at all three scales.
- Step 4: production-generated `Ready to print · 1 sheet(s).`, Diagnostic Monitor `Ready`, operator ERROR count 0 -> 0 at all scales.
- Print-to-PDF: 1800x1200 at 300 DPI, exactly one 432x288 pt (6x4 inch) page, one image XObject.

Physical Epson printing was not required because v0.12.116 changed only Settings/Admin UI presentation and did not change production print/layout/raster/printer-handoff code.
