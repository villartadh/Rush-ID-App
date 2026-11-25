# Rush ID Maker v0.13.0 - Windows Acceptance Rejection Record

**Status:** REJECTED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.121

## Evidence audited

- One-Click session: `LDC-20261005044320-B612B8`
- One-Click support ZIP SHA-256: `21662346a152b55d363ec76490ffa15fbcadee71ecb257f6313d61af9c8e09da`
- Display-scaling session: `LDC-20261005044546-D739BD`
- Scaling support ZIP SHA-256: `2dcb064f7b45193615452f4d8e7d309ed3d4ae1c346cc27ca794c6a2490ce267`

Both uploaded ZIPs matched their sidecars and passed CRC. One-Click controlled 1,528 evidence files and all 1,528 matched size/SHA-256. Scaling controlled 117 evidence files and all 117 matched.

## Windows result

Display scaling PASS at 100% / 125% / 150%, exact DPR 1 / 1.25 / 1.5, exact-HWND WinApp UI Automation PASS, WGC PASS, all six fixtures issue count 0, genuine Step 4 `Ready to print · 1 sheet(s).`, App Status `Ready`, operator ERROR 0 -> 0, AI Photo Quality Inspector visible/readable with six checks and advisory-only wording, and original 100% restoration PASS.

One-Click SETUP/UI_AUTOMATION/PDF_PRINT/CLEANUP/REPORT passed, including Playwright 41/41 and exact 6x4 PDF proof, but REGRESSION failed. 85 / 91 command results passed; six failed. Four failures were direct historical 0.12-line assertions (`v0.12.69`, `.70`, `.72`, `.78`) that incorrectly rejected valid package version `0.13.0`. Two failures were stale live-baseline commands still expecting v0.12.119 instead of accepted v0.12.121.

## Decision

v0.13.0 is rejected as immutable release evidence. Its Advanced AI Phase 1 product/UI and scaling evidence are retained as proven positives. The repair must roll forward in a new version and must make One-Click use archive-safe 0.13-line wrappers plus current v0.12.121 baseline/protection contracts. Real-photo AI threshold UAT remains required before Phase 1 is considered production-stable.
