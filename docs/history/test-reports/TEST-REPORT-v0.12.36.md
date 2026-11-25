# Rush ID Maker v0.12.36 Test Report

## Automated tests

`npm test` — PASS.

New/updated contracts:

- `tests/review-package-preview-sync-v0.12.34.test.js` — updated to require a single Step 2 Photo preview.
- `tests/custom-template-preview-sync-v0.12.33.test.js` — updated for the single-preview architecture.
- `tests/custom-id-template-flow-v0.12.31.test.js` — updated for removal of the duplicate Step 2 ID preview.
- `tests/step2-preview-background-pan-v0.12.36.test.js` — PASS.

## Scope protected

- Template/package workflow
- Background-removal engine contracts
- History/reprint contracts
- Admin/security contracts
- Printing/raster/layout contracts

## Physical test

A fresh physical 4×6 print on the Epson L11050 remains required before final release acceptance.
