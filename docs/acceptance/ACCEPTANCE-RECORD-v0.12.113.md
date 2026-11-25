# Rush ID Maker v0.12.113 Acceptance Record

**Decision:** ACCEPTED / IMMUTABLE

- Release: **v0.12.113 — Windows Acceptance Harness Packaging + Step 4 Fixture Navigation Hotfix**
- Accepted Source Candidate SHA-256: `78081b889e157e2353f92e3ea1cc72cf0f9f4c5fdc06f6b168081a0d31e64f78`
- One-Click Windows session: `LDC-20261004081017-EF3669`
- One-Click support ZIP SHA-256: `5e6f543fc968668509a983c44831d66fe586a6cb7214fd1eed76f1a1f0752f40`
- One-Click gate: SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS
- Registered command results: **67/67 PASS**
- Playwright/Electron journey: **29/29 PASS**
- Print-to-PDF: PASS — 1800×1200 at 300 DPI, one exact 6×4-inch page, 432×288 pt MediaBox, one image XObject
- One-Click support manifest: **1160/1160 evidence payload files matched byte size/SHA-256**
- Display-scaling Windows session: `LDC-20261004081310-D190DA`
- Display-scaling support ZIP SHA-256: `a4121dd483834a17d860c6fda34998fc7036712a9593c20824ab0281228bb384`
- Display scaling: **100% / 125% / 150% PASS**, exact DPR 1.00 / 1.25 / 1.50
- Exact-HWND Microsoft WinApp UI Automation: PASS
- WGC recording/frame evidence: PASS
- Primary `frame-package-preset-management`: 0 layout issues at all scales
- Secondary `print-readiness-ready-state`: production-generated `Ready to print · 1 sheet(s).`, Diagnostic Monitor `Ready`, operator ERROR count 0→0 at all scales
- Original 100% display scale restoration: PASS
- Display-scaling support manifest: **57/57 evidence payload files matched byte size/SHA-256**
- Physical Epson print: **NOT REQUIRED** because v0.12.113 introduced no new production print/layout/raster/printer-handoff change

## Promotion rule

v0.12.113 is the new accepted/protected source and production-behavior baseline. Future development must clone the exact accepted v0.12.113 source non-destructively. v0.12.113 must never be edited in place. v0.12.101 remains retained as an older rollback/history baseline; v0.12.111 and v0.12.112 remain rejected immutable evidence.
