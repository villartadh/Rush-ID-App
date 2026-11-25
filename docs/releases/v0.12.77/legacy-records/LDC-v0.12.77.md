# Rush ID Maker Local Development Control - v0.12.77

## Release purpose
v0.12.77 corrects the failed v0.12.76 Windows backup-validation acceptance path, stale LDC evidence baseline metadata, and the Settings **Backup & recovery** disclosure-header layout without enabling restore or changing photo/layout/print behavior.

## Required LDC behavior
- Candidate: v0.12.77.
- Accepted rollback baseline: v0.12.75.
- Production behavior reference: v0.12.69.
- Protected source verification: 0 failures; only seven authorized backup/hotfix paths may differ from v0.12.75.
- Targeted Gate includes v0.12.77 backup path, Settings UI, evidence baseline, scoped-source protection, and LDC UI regressions.
- Gate/session/support metadata must identify baseline `0.12.75`.
- Human acceptance must prove Create Backup -> Validate Backup on the generated folder, the corrected collapsed/expanded Settings disclosure layout, and a normal main-app smoke. Private backup contents stay outside support evidence.
