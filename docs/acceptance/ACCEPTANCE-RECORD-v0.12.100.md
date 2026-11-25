# Rush ID Maker v0.12.100 Acceptance Record

**Decision:** ACCEPTED / IMMUTABLE  
**Accepted release:** v0.12.100 - Rush-Mode History/Reprint Automation Hotfix  
**Acceptance date:** 2026-10-01  
**Previous accepted baseline:** v0.12.97  
**Immediate rollback after promotion:** v0.12.97  
**Rejected intervening candidates:** v0.12.98, v0.12.99

## Evidence identity

- Windows Support-LDC session: `LDC-20261001051025-2EAAB1`.
- Support archive: `rush-id-maker-v0.12.100-support-LDC-20261001051025-2EAAB1.zip`.
- Support archive SHA-256: `21e6a9ec4798841b711c349908d65e6a1c2c2bb996b2ec88505827d81f0e9613`.
- Accepted Source Candidate SHA-256: `d3ae29de2623157ea9d8a08f45c1a5c63755375afa828e81ec34d8e38871e75a`.
- Operator screen recording: `20261001-0509-48.5063715.mp4`.
- Screen-recording SHA-256: `29f9b82a6cb8b53ac7a4e5f6071b7abf4bdf0b987577809c437ec3bf9877e2bf`.
- Support archive integrity: PASS; 1,166 manifest-listed evidence files matched byte size and SHA-256, with only `support-archive-manifest.json` as the additional archive entry.
- Privacy / visual review: PASS; visual evidence marked `OPERATOR_REVIEW_APPROVED`.

## Windows Automatic Test Gate

| Phase | Result |
| --- | --- |
| SETUP | PASS |
| REGRESSION | PASS |
| UI_AUTOMATION | PASS |
| PDF_PRINT | PASS |
| CLEANUP | PASS |
| REPORT | PASS |

- Command results: **55/55 PASS**.
- Playwright/Electron journey: **29/29 PASS**.
- `AUTO-002`: exact v0.12.100 version/title PASS.
- `AUTO-002B`: stale-release guard PASS.
- `AUTO-RPR-001`: History/Reprint isolated working identity and source preservation PASS using Rush-visible Quantity + Add controls.
- `AUTO-PDF-001`: Print-to-PDF proof PASS.

## Print-to-PDF proof

- Production raster: 1800 x 1200 px at 300 DPI.
- PDF page count: 1.
- PDF MediaBox: 432 x 288 pt = exactly 6 x 4 inches.
- PDF header / EOF: PASS.
- Image XObject count: 1.

A new Epson hardware print was not required because v0.12.100 introduced no new production layout/print changes; the accepted v0.12.97 device-sensitive print/layout evidence remains the hardware reference.

## Production protection

- Protected source baseline used during acceptance: v0.12.97.
- Production files checked: 63.
- Unchanged vs v0.12.97: 62.
- Cumulative authorized production change: `src/renderer.js` only (History/Reprint identity isolation introduced in the v0.12.98 line and accepted through v0.12.100).
- Unauthorized production changes: 0.
- Result: PASS.

## Decision

**v0.12.100 is ACCEPTED as the current immutable product/source baseline.**

Future work must clone the exact accepted v0.12.100 Source Candidate rather than edit it in place. v0.12.97 becomes the immediate rollback/reference baseline. v0.12.98 and v0.12.99 remain rejected historical candidates.
