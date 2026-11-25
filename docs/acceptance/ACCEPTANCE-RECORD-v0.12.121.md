# Rush ID Maker v0.12.121 - Acceptance Record

**Status: ACCEPTED / IMMUTABLE**

Rush ID Maker v0.12.121 - One-Click Hidden-State Automation Action Support Hotfix was independently accepted on 2026-10-05 from exact Windows support evidence. The core operator workflow is frozen at this baseline. Future development must clone this release and must not edit accepted v0.12.121 in place.

## Windows acceptance evidence

### One-Click Automatic Test Gate
- Session: `LDC-20261005015901-BB7299`
- Support ZIP SHA-256: `8e4fc7d098b0e503afd03ece807dc1be05c1671687d70136f4f2654c5bb1d6b5`
- ZIP CRC: PASS
- Internal evidence manifest: 1,529 / 1,529 files matched byte size and SHA-256
- SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT: PASS
- Registered command results: 85 / 85 PASS
- Playwright/Electron automation: 41 / 41 PASS
- `AUTO-014F` standalone hidden-state assertion: PASS
- Print-to-PDF: 1800 x 1200 raster at 300 DPI; exactly one page; MediaBox 432 x 288 pt = 6 x 4 inches; valid PDF header/EOF; one image XObject
- Privacy: PASS
- Operator visual review: 1,126 visual files approved

### Display Scaling Test All & Restore
- Session: `LDC-20261005021305-95C1AF`
- Support ZIP SHA-256: `ece4e4a9af2b86a4ff8406aedf6a20a973c1977a949c63f62980c0e997d8b26b`
- ZIP CRC: PASS
- Internal evidence manifest: 102 / 102 files matched byte size and SHA-256
- 100% / 125% / 150% PASS with DPR 1 / 1.25 / 1.5
- Exact-HWND Microsoft WinApp UI Automation: PASS
- WGC capture: PASS
- Step 3 `frame-package-preset-management`: 0 issues at all scales
- Step 4 `print-readiness-ready-state`: 0 issues at all scales; production-generated `Ready to print · 1 sheet(s).`; App Status `Ready`; operator ERROR count 0 -> 0
- Settings/Admin `settings-admin-operator-hierarchy`: 0 issues at all scales
- History/Reprint `history-reprint-operator-separation`: 0 issues at all scales
- Operator Status `operator-status-consolidation`: 0 issues at all scales; Recent activity collapsed by default
- Original 100% scale restoration: PASS
- Privacy: PASS
- Operator visual review: all 54 scaling visual files approved

## Promotion decision
v0.12.121 is the accepted/protected core-operator baseline. v0.12.119 remains rollback/history. v0.12.120 remains rejected immutable evidence. Physical Epson print was not required because print/layout/raster/printer-handoff code was unchanged. The next major roadmap phase is Advanced AI before Business Layer.
