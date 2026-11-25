# Rush ID Maker v0.12.119 - Acceptance Record

**Status: ACCEPTED / IMMUTABLE**

Rush ID Maker v0.12.119 - One-Click Live Behavior Contract Version-Independence Hotfix was independently accepted on 2026-10-05 from exact Windows support evidence. Future development must clone this release and must not edit accepted v0.12.119 in place.

## Windows acceptance evidence

### One-Click Automatic Test Gate
- Session: `LDC-20261004234551-F3C8A0`
- Support ZIP SHA-256: `88f2b31fb8ab8c0bcb27452c6e86b640a3dc9ac309d4dcdcd9da3e278d2fce80`
- ZIP CRC: PASS
- Internal evidence manifest: 1,463 / 1,463 files matched byte size and SHA-256
- SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT: PASS
- Registered command results: 81 / 81 PASS
- Playwright/Electron automation: 37 / 37 PASS
- Print-to-PDF: 1800 x 1200 raster at 300 DPI; exactly one page; MediaBox 432 x 288 pt = 6 x 4 inches; valid PDF header/EOF; one image XObject
- Privacy: PASS
- Operator visual review: 1,087 visual files approved

### Display Scaling Test All & Restore
- Session: `LDC-20261004234736-3C0CAA`
- Support ZIP SHA-256: `bc8bd108061fccf51545ed9fa14bb8ad65bfa95b80f247c19a457404eaf50bfe`
- ZIP CRC: PASS
- Internal evidence manifest: 87 / 87 files matched byte size and SHA-256
- 100% / 125% / 150% PASS with DPR 1 / 1.25 / 1.5
- Exact-HWND Microsoft WinApp UI Automation: PASS
- WGC capture: PASS
- Step 3 `frame-package-preset-management`: 0 issues at all scales
- Step 4 `print-readiness-ready-state`: 0 issues at all scales; production-generated `Ready to print · 1 sheet(s).`; Diagnostic Monitor `Ready`; operator ERROR count 0 -> 0
- Settings/Admin `settings-admin-operator-hierarchy`: 0 issues at all scales
- History/Reprint `history-reprint-operator-separation`: 0 issues at all scales
- Original 100% scale restoration: PASS
- Privacy: PASS
- Operator visual review: all 45 scaling visual files approved

## Promotion decision
v0.12.119 is the current accepted/protected Rush ID Maker release baseline. v0.12.116 remains rollback/history. v0.12.117 and v0.12.118 remain rejected immutable evidence. Physical Epson print was not required because print/layout/raster/printer-handoff code was unchanged.
