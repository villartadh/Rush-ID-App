# Rush ID Maker v0.12.96 Acceptance Record

**Decision:** ACCEPTED  
**Windows Support-LDC session:** `LDC-20260930035741-F7A4D2`  
**Support ZIP SHA-256:** `6293e7e2f36a5f1b0012cad81e56b805de1b1a4ebd99ccf07ca9089d1e77be68`

## Accepted evidence

- SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT: PASS.
- Playwright/Electron journey: 28/28 PASS, including exact current version/title and stale-release guard.
- Print-to-PDF: 1800x1200 raster at 300 DPI, one exact 432x288 pt (6x4 inch) page.
- Production source protection against v0.12.94: 63/63 unchanged, 0 authorized changes, 0 failures.
- Support archive: 755 manifest-listed evidence files verified by size/SHA-256; visual/privacy review PASS.
- No repeat OS-scaling or Epson print was required because v0.12.96 changed no production UI/layout/print behavior.

## Baseline roles after acceptance

- Accepted baseline: **v0.12.96**.
- Immediate rollback: **v0.12.94**.
- Older rollback/reference: **v0.12.93**.
- Frozen UI / physical-print reference: **v0.12.69**.

Future work must clone v0.12.96 rather than edit it in place.
