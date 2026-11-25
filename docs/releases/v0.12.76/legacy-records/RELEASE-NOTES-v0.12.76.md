# Rush ID Maker v0.12.76 - Backup & Update Readiness

## Added
- **Backup & recovery** section in Settings & administration.
- Admin-protected **Create backup** and **Validate backup** actions.
- `BackupService` with allowlisted app-managed data capture.
- `backup-manifest.json` with per-file SHA-256, byte size, app version and encryption/portability warning.
- `renderer-state.json` containing only four application-owned localStorage keys.
- Immediate backup verification before a backup is reported successful.
- Tamper/path-traversal validation and cancellation handling.

## Safety boundary
v0.12.76 does **not** restore or overwrite application data. Restore is deferred until this backup format passes Windows acceptance. Backup folders may contain customer data and encrypted photo assets and must be stored securely. OS-backed encrypted records may be tied to the Windows user/profile that created them.

## Preserved
The accepted v0.12.75 hierarchy, LDC/launcher, privacy/Admin behavior, and v0.12.69 UI/print contracts remain protected. Layout/printing/Auto Frame code is outside this release scope.
