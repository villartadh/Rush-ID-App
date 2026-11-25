# Rush ID Maker v0.12.72 — Release Notes

## Privacy/Admin Service Boundary & Recovery Hardening

### Product architecture
- Added `PrivacyOperationsService` as the single application-service boundary for protected job deletion, privacy policy save, retention cleanup, customer/job export and startup automatic cleanup.
- Reduced Electron `main.js` privacy/admin IPC handlers to thin delegation plus one injected native export-folder chooser.
- Preserved the renderer/preload API and Settings UI unchanged.

### Failure/recovery behavior
- Job deletion now removes photo assets first and stops before history deletion if asset removal fails.
- Partial history-delete or retention-cleanup failures are reported explicitly instead of being silently counted as success.
- Manual and automatic retention cleanup now share the same policy/summary code path.
- Export writes `job.json` plus `export-manifest.json`, recording which source/processed assets were exported or unavailable.
- Export diagnostics record counts/status, not the operator-selected destination path.

### Scoped source protection
v0.12.72 authorizes exactly three production source changes: `src/application.js`, `src/main.js`, and new `src/services/PrivacyOperationsService.js`. The accepted v0.12.71 source manifest protects every other production file. Current verification: 53 unchanged baseline files, 3 authorized scoped changes, 0 failures.

### Unchanged production contracts
No intentional changes to photo import, YuNet/MODNet, framing, Auto Frame, PASS/CHECK/ADJUST, package layout, 4×6 raster generation, printing, History/Reprint UI, Settings UI, preload API, renderer workflow, CSS, or physical print mathematics.

### Release state
**Candidate / PENDING HUMAN** until the versioned Windows checklist passes.
