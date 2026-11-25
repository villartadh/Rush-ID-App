# Rush ID Maker v0.12.80 — Acceptance Record

**Release:** v0.12.80 — Automated Print-to-PDF Regression Foundation  
**Decision:** **ACCEPTED**  
**Accepted baseline promoted from:** v0.12.79  
**Rollback after promotion:** v0.12.79  
**Frozen UI / physical-print reference:** v0.12.69

## Windows acceptance evidence

- Session: `LDC-20260928095900-DB045D`
- SETUP: PASS
- REGRESSION: PASS
- UI_AUTOMATION: PASS
- PDF_PRINT: PASS
- CLEANUP: PASS
- REPORT: PASS
- Playwright/Electron mapped journey: 23/23 PASS
- Playwright Core: 1.63.0
- Electron: 44.2.0
- Privacy status: PASS
- Visual evidence: OPERATOR_REVIEW_APPROVED
- Protected production source: 63 unchanged / 0 authorized production changes / 0 failures

## Print-to-PDF proof

The accepted Windows session generated the deterministic 4×6 calibration PDF from the production 1800×1200 calibration raster and unchanged PrintEngine HTML. The proof recorded one PDF page with a 432×288-point MediaBox (6×4 inches), valid PDF header/EOF, one image XObject, and PDF SHA-256 `84aa56c20229aacbe4b6c1acd7d2ad8e373ff493e13547868d72409f455a2f68`.

This is software print-pipeline evidence only. It does not relabel physical Epson output as PASS. Physical Epson + USB-camera validation remains a future higher-level hardware gate when device-sensitive print behavior changes.

## Support archive integrity

User-supplied support archive:

`rush-id-maker-v0.12.80-support-LDC-20260928095900-DB045D.zip`

SHA-256:

`09410858fe965f20f6a59b1aa285155ffd458bb1da30f1f7d5aa702cd22fbbc7`

The reviewed archive contained 619 manifest-listed entries with zero missing files, zero size/SHA-256 mismatches, and successful ZIP CRC/readability verification.

## Promotion decision

v0.12.80 is the accepted engineering/product baseline. v0.12.79 becomes the rollback baseline. No new physical print, backup, or full scaling acceptance was required because v0.12.80 changed only LDC/test/evidence tooling and kept all accepted production `src/` bytes unchanged.
