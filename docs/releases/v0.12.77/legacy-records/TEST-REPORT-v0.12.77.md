# Rush ID Maker v0.12.77 - Test Report

## Candidate status
**Engineering verification complete / Windows acceptance pending.**

## Automated results
- v0.12.76 historical backup contracts: PASS.
- v0.12.77 exact-root / single-parent / ambiguous-parent backup validation path regression: PASS.
- v0.12.77 Backup & recovery Settings disclosure UI contract: PASS.
- v0.12.77 LDC evidence baseline regression: PASS (`0.12.75`).
- v0.12.77 scoped production protection: PASS - 56 unchanged v0.12.75 files, 7 authorized paths, 0 failures.
- Source-tree preflight: PASS - 0 required failures; clean-container Electron/model items are advisories only.
- Complete historical regression through v0.12.77: PASS.
- LDC Targeted Gate: PASS automated phases -> PENDING HUMAN (`LDC-20260927124836-F77F8A`).
- LDC Full Gate: PASS automated phases -> PENDING HUMAN (`LDC-20260927124837-E79C72`).
- Engineering support archive: PASS; SHA-256 `db9e163950d22db68a0def8c74ddaed103d334fef91be79cbd75c480d75fe504`.

## Required Windows acceptance
Create one disposable backup, validate the exact generated backup folder, visually confirm the corrected collapsed/expanded Backup & recovery header at normal scaling and preferably 125%/150%, smoke the main workflow, then create the sanitized LDC support archive. Do not upload the private backup itself.
