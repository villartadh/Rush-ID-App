# Rush ID Maker v0.12.76 - Technical Project Report

## Abstract
Rush ID Maker v0.12.76 introduces a non-destructive local backup and validation foundation before destructive restore or production update migration is attempted. Starting from the accepted v0.12.75 organized baseline, the release adds an Administrator-authorized BackupService, trusted Electron IPC, Settings controls, a strict renderer-state allowlist, per-file SHA-256/size metadata, immediate post-write validation, and explicit Windows OS-backed encryption portability warnings. Only six production source paths are authorized to change; framing, layout, printing and photo-processing contracts remain protected. Automated verification covers authorization, cancellation, allowlisting, integrity tampering, unsafe relative paths, UI/IPC contracts and source-scope protection. Windows acceptance remains required for native folder dialogs and an operator-created disposable backup. Restore is intentionally deferred until the backup format is accepted.

## Introduction
Reliable application updates require recoverable local data. Rush ID Maker stores customer/job history, encrypted photo assets, privacy/Admin state, printer profiles and renderer-local operator presets. A broad copy of the Electron user profile would include unrelated caches/logs and make recovery behavior difficult to reason about. v0.12.76 therefore defines an explicit managed-data backup boundary.

## Methods
A dedicated `BackupService` receives the Electron user-data path and AdminService. Creation requires an active Admin session. Only known managed files are copied, plus a renderer-generated allowlisted snapshot of four Rush ID Maker localStorage values. Each copied file is hashed with SHA-256 and recorded in `backup-manifest.json`; the temporary backup is fully revalidated before atomic folder rename. Validation rejects missing files, hash/size mismatches and unsafe relative paths. Restore IPC is intentionally absent.

## Results
Focused automated tests pass for backup service behavior, UI/IPC exposure and scoped production protection. Source-tree preflight passes with zero required failures. The complete historical regression suite through v0.12.76 passes. The LDC Targeted Gate and Full Gate pass all automated phases and settle correctly as `PENDING HUMAN`; the final engineering Full Gate session is `LDC-20260927102146-083E96`. The sanitized engineering support archive is generated successfully with SHA-256 `b9082ed1087b90808078971cffaf2659203d198b627b93636f442693d32d2419`. A clean source-ZIP extraction verifies 479 manifest entries with zero mismatches, passes preflight with zero required failures, and passes the focused v0.12.76 suite. Windows UAT remains pending for the native folder dialogs and operator-created disposable backup; that evidence must not be inferred from automated tests.

## Discussion
The design favors recoverability evidence over early destructive restore. Raw encrypted vault/history/Admin records are preserved without decrypting customer information during backup, reducing plaintext exposure. The tradeoff is that Windows safeStorage-backed material may not be portable across accounts or machines; that boundary must be tested before restore is enabled.

## Conclusion
v0.12.76 establishes a deterministic, inspectable backup format and integrity check while protecting accepted photo/print behavior. All declared engineering gates are complete; promotion now depends only on Windows operator acceptance for backup creation/validation and a short unchanged-workflow smoke check.

## Recommendation
After acceptance, implement restore as a separately scoped release with pre-restore backup, compatibility checks, application restart, rollback and copied-real-data migration tests.
