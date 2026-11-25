# Rush ID Maker Acceptance Record - v0.12.91

**Decision:** ACCEPTED  
**Accepted release:** v0.12.91 - Accepted Baseline Promotion + Release Metadata Synchronization  
**Acceptance date:** 2026-09-29  
**Previous accepted baseline:** v0.12.90  
**Rollback baseline after promotion:** v0.12.90  
**Frozen UI / physical-print behavior reference:** v0.12.69

## Evidence identity

- Windows Support-LDC session: `LDC-20260929115107-90EFFF`
- Support archive: `rush-id-maker-v0.12.91-support-LDC-20260929115107-90EFFF.zip`
- Support archive SHA-256: `aca425d9729e7f3fe0015e0df26227ba5fbd20dc81a0537152fe40d0851e3cf6`
- Support archive integrity: PASS; 742 evidence files listed by the support manifest, with all listed sizes/SHA-256 matching and no missing or unexpected files.
- Exact-package Windows One-Click gate: READY FOR ACCEPTANCE.

## Windows acceptance results

| Phase | Result |
| --- | --- |
| SETUP | PASS |
| REGRESSION | PASS |
| UI_AUTOMATION | PASS |
| PDF_PRINT | PASS |
| CLEANUP | PASS |
| REPORT | PASS |

Playwright/Electron automatic journey: **28/28 PASS**, 0 failed, 0 blocked.

## Print-to-PDF proof

- Production raster: 1800 x 1200 px at 300 DPI.
- PDF page count: 1.
- PDF MediaBox: 432 x 288 pt = exactly 6 x 4 inches.
- PDF header/EOF and image-XObject checks: PASS.
- This software proof does not claim a new Epson hardware test because v0.12.91 changed no device-sensitive print behavior.

## Production protection

- Accepted source used by v0.12.91: v0.12.90.
- Production files checked: 63/63.
- Production files changed: 0.
- Authorized production changes: 0.
- Result: PASS.

## UI, privacy, and scaling

- Key Settings, Diagnostic Monitor, narrow-viewport, PDF/final screenshots: no blocking layout issue found.
- Visual privacy review: approved 518 visual files; support `privacyStatus`: PASS.
- Native 100%/125%/150% scaling: NOT APPLICABLE for v0.12.91 because it changed no visible layout or scaling-controller behavior. The accepted v0.12.90 native foreground-visible scaling evidence remains authoritative.

## Decision

**v0.12.91 is ACCEPTED as the synchronized product/source baseline.**

Future work must clone v0.12.91 rather than edit it in place. v0.12.90 becomes the immediate rollback baseline; v0.12.84 remains an older native-scaling rollback/reference; v0.12.69 remains the frozen UI/physical-print behavior reference.
