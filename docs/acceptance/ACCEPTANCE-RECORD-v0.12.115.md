# Rush ID Maker v0.12.115 Acceptance Record

**Status:** ACCEPTED / IMMUTABLE  
**Promotion date:** 2026-10-04  
**Release:** v0.12.115 - One-Click Historical Baseline Registry Rollover Hotfix

## Accepted Windows evidence

- One-Click session: `LDC-20261004115446-1AEA62`
- One-Click support ZIP SHA-256: `df4441ea3d572b1ab1be103087191e230ddb7089e72077a66c313fe2528efa11`
- One-Click support manifest: 1,160/1,160 evidence files matched byte size and SHA-256.
- Gate result: SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS.
- Registered command results: 72/72 PASS.
- Electron journey: 29/29 PASS.
- Print-to-PDF: PASS; 1800x1200 @ 300 DPI, one 432x288 pt (6x4 inch) page, one image XObject.
- Display-scaling session: `LDC-20261004115626-B9AEFE`
- Display-scaling support ZIP SHA-256: `c135b3cced90c2cff5c7fd07fc8aa431dc8e7f584a6a552ac9a2b80405e07715`
- Scaling support manifest: 57/57 evidence files matched byte size and SHA-256.
- 100% / 125% / 150% PASS with DPR 1.00 / 1.25 / 1.50, exact-HWND WinApp UI Automation, WGC capture, primary Step 3 and secondary Step 4 zero layout issues, Step 4 `Ready to print`, Diagnostic Monitor `Ready`, zero new operator ERROR rows, and restoration to original 100% scale.

## Baseline policy

v0.12.115 is the accepted release baseline and must not be edited in place. Its production `src/` bytes remain the accepted v0.12.113 production-source state. Future candidates must clone v0.12.115 and explicitly authorize any production source changes.
