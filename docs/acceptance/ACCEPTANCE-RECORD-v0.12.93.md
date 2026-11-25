# Rush ID Maker v0.12.93 Acceptance Record

**Decision:** ACCEPTED  
**Windows Support-LDC session:** `LDC-20260929144356-34FEDD`  
**Support ZIP SHA-256:** `b2695ce7342590767b44608d6ece4acc6627fbe6c728dcf34afc42888942154f`

## Accepted evidence

- SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT: PASS.
- Playwright/Electron journey: 28/28 PASS; `AUTO-002` exact v0.12.93 version/title and stale-wording protection PASS.
- Print-to-PDF: 1800x1200 raster at 300 DPI, one page, exact 432x288 pt (6x4 inch) MediaBox.
- Production source protection against v0.12.91: 63/63 unchanged, 0 authorized changes, 0 failures.
- Support archive: 737 manifest-listed evidence entries verified; privacy review PASS; key visual evidence showed no blocking layout/readability issue.
- OS scaling: not applicable for v0.12.93 because it changed no visible production UI/scaling behavior.
- Physical Epson/USB-camera gate: not required for v0.12.93 because device-sensitive behavior did not change.

## Baseline roles after acceptance

- Accepted baseline: **v0.12.93**.
- Immediate rollback: **v0.12.91**.
- Older foreground-scaling reference: **v0.12.90**.
- Frozen UI / physical-print reference: **v0.12.69**.

Future work must clone v0.12.93 rather than edit it in place.
