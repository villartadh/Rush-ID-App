# Project Current State — v0.12.72

- Accepted engineering baseline / rollback: **v0.12.71**.
- Accepted production/UI behavior baseline: **v0.12.69 Final UI Freeze**.
- Current candidate: **v0.12.72 — Privacy/Admin Service Boundary & Recovery Hardening**.
- Authorized production changes: `src/application.js`, `src/main.js`, `src/services/PrivacyOperationsService.js` only.
- Privacy-sensitive deletion, retention cleanup, export and startup cleanup are centralized behind `PrivacyOperationsService`.
- Scoped source verification: **53 unchanged baseline files + 3 authorized scoped changes + 0 failures**.
- Renderer/preload/UI/layout/print production source is unchanged from accepted v0.12.71.
- Focused v0.12.72 tests: **PASS**.
- Complete historical `npm test` suite through v0.12.72: **PASS**.
- Source preflight: **PASS required checks; 0 required failures** (clean-container runtime/model advisories remain expected first-run dependencies).
- Targeted Gate: `LDC-20260927061522-34ED16` — automated phases **PASS**, overall **PENDING HUMAN**.
- Full Gate: `LDC-20260927062304-95120C` — automated phases including full historical regression **PASS**, overall **PENDING HUMAN**.
- Engineering support archive SHA-256: `e7bbf64e42794860b6d3b54d4e912b63d05f1449a5047d984aaf6027a8e8c206`.
- Remaining gate: Windows UAT-072-01..06 with support ZIP/checksum and screenshots/recording.
