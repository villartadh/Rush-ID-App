# Rush ID Maker v0.12.79 — Release Notes

## Release Metadata Synchronization + Automatic Test Gate Hardening

Based on accepted v0.12.77 and carrying forward the v0.12.78 Playwright/Electron Automatic Test Gate foundation.

### Fixed
- Live application release title is now synchronized with current package release metadata.
- Trusted IPC exposes version + release title to the sandboxed renderer.
- Restore-disabled wording is version-neutral to prevent future stale-version UI defects.
- Playwright now asserts the exact current release label and rejects stale release wording in the live application UI.
- LDC candidate title is sourced from the same package release metadata.

### Preserved
Normal production photo/framing/layout/print/history/privacy/backup behavior is unchanged beyond metadata wording and test-only automation isolation.

### Future print testing
Print-to-PDF/PDF inspection is the intended normal automated print-pipeline regression layer. Physical Epson + USB-camera validation remains a future higher-level hardware gate for device-sensitive changes.
