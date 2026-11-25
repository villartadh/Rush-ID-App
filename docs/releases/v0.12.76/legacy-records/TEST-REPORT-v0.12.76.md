# Rush ID Maker v0.12.76 - Test Report

## Candidate status
**Engineering verification complete / Windows acceptance pending.**

## Automated results
- BackupService authorization/allowlist/hash/tamper/unsafe-path/cancel: PASS.
- Backup Settings/trusted IPC contract: PASS.
- Scoped production protection against accepted v0.12.75: PASS - 57 unchanged files, 6 authorized paths, 0 failures.
- Source-tree preflight: PASS - 0 required failures; clean-container Electron/model items are advisories only.
- Complete historical regression suite through v0.12.76: PASS.
- LDC Targeted Gate: PASS automated phases -> PENDING HUMAN.
- LDC Full Gate: PASS automated phases -> PENDING HUMAN.
- Final Full Gate session: `LDC-20260927102146-083E96`.
- Engineering support archive: PASS; SHA-256 `b9082ed1087b90808078971cffaf2659203d198b627b93636f442693d32d2419`.
- Clean source ZIP fresh-extraction verification: PASS - 479 manifest entries, 0 hash/size mismatches; preflight PASS with 0 required failures; `test:v0.12.76` PASS.

## Required Windows acceptance
Create one disposable/operator-controlled backup through Settings, validate that same backup, confirm the primary workflow and single-click LDC launch/focus remain usable, then create the sanitized LDC support archive. The private backup itself must not be uploaded.

No physical print is newly required because print/layout code is outside release scope. Any observed regression still blocks promotion.
