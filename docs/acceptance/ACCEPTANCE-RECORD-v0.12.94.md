# Rush ID Maker v0.12.94 Acceptance Record

**Decision:** ACCEPTED  
**Windows Support-LDC session:** `LDC-20260930011448-7FA005`  
**Support ZIP SHA-256:** `0f63ee91bb6e9401d7c3024a8299b80b4f2d02033d06d27d79f561689ff4c6ef`

## Accepted Windows evidence

- SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT: PASS.
- Playwright/Electron journey: 28/28 PASS.
- Print-to-PDF: 1800x1200 raster at 300 DPI, one page, exact 432x288 pt (6x4 inch) MediaBox.
- Production source protection against v0.12.93: 62 unchanged files + exactly one authorized change `src/layout/layout-engine.js`; 0 failures.
- Support archive manifest: 744 evidence files verified by size/SHA-256; privacy review PASS.

## Targeted physical Epson acceptance

- Package: 1x1 in x8 + 1.5x1.5 in x5 + 2x2 in x4 = 17 photos.
- Manual spacing: margin 0.05 in; gap 0.05 in.
- Expected and observed: exactly 2 sheets of 4x6 paper.
- Physical photos/ruler evidence: no visible overlap or clipping; representative photo sizes consistent with 1.0, 1.5 and 2.0 inch squares; Actual Size/100% workflow confirmed.

## Baseline roles after acceptance

- Accepted baseline: **v0.12.94**.
- Immediate rollback: **v0.12.93**.
- Older rollback/reference: **v0.12.91**.
- Foreground-scaling reference: **v0.12.90**.
- Frozen UI / physical-print reference: **v0.12.69**.

Future work must clone v0.12.94 rather than edit it in place.
