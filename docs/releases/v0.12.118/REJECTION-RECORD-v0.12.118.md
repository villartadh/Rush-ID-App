# Rush ID Maker v0.12.118 - Rejection Record

**Status:** REJECTED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.116  
**Decision date:** 2026-10-04

## Windows evidence

### Display Scaling - PASS

Session `LDC-20261004141510-1E66A3`.

- Support ZIP SHA-256: `ee500861816efa6bb35490c93af63fa90b514eb4ddc02da8d142bc494f5f5096`.
- ZIP CRC: PASS.
- Internal support manifest: 87/87 evidence files independently matched byte size and SHA-256; only the support manifest itself was outside the inventory.
- 100% / 125% / 150%: PASS.
- DPR: exactly 1.00 / 1.25 / 1.50.
- Exact-HWND Microsoft WinApp UI Automation: PASS.
- WGC capture: PASS.
- Step 3 fixture: 0 issues at all scales.
- Step 4 print-readiness fixture: 0 issues at all scales; `Ready to print · 1 sheet(s).`; Diagnostic Monitor `Ready`; operator ERROR count 0 -> 0.
- Settings/Admin fixture: 0 issues at all scales.
- History/Reprint fixture: 0 issues at all scales.
- Original 100% scale restoration: PASS.
- Privacy: PASS; operator visual review approved for 45 visual files.

### One-Click - FAIL

Session `LDC-20261004141738-F4EFC7`.

- Support ZIP SHA-256: `e39f367366862aaa192c986c565cc655aa00cd7ea6ac4b6443901f20a2df3f5b`.
- ZIP CRC: PASS.
- Internal support manifest: 1,453/1,453 evidence files independently matched byte size and SHA-256; only the support manifest itself was outside the inventory.
- SETUP: PASS.
- REGRESSION: **FAIL**.
- UI_AUTOMATION: PASS (37/37).
- PDF_PRINT: PASS (1800x1200 @300 DPI, one exact 432x288 pt = 6x4 inch page, one image XObject).
- CLEANUP: PASS.
- REPORT: PASS.
- 78/80 registered command results passed.

Exactly two live-registry commands failed because tests described as current-package compatible still pinned package version `0.12.117`:

1. `v0.12.117 History/Reprint operator separation regression` -> `tests/history-reprint-operator-separation-v0.12.117.test.js`.
2. `v0.12.116 Settings/Admin accepted behavior regression (current-package compatible)` -> `tests/settings-admin-hierarchy-v0.12.117.test.js`.

Both received actual package version `0.12.118` and asserted expected `0.12.117`.

## Root cause

The v0.12.118 registry repaired stale accepted-baseline test references, but two live product-behavior contracts still contained release-version assertions. Product behavior tests and release identity tests were not fully separated.

## Decision

Do not promote v0.12.118. Preserve its product/scaling positives unchanged. The follow-up candidate must use package-version-independent live product-behavior contracts and keep release identity/version checks in dedicated release-specific metadata tests.
