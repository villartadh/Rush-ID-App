# Rush ID Maker v0.12.75 - Housekeeping Packaging Hotfix

## Fix
The v0.12.74 source ZIP omitted `docs/releases/LDC-v0.12.74.md`, causing the one-click bootstrap preflight to fail safely on Windows. v0.12.75 restores the current canonical LDC release-guide contract using `docs/releases/LDC-v0.12.75.md`, archives the v0.12.74 LDC guide under `docs/history/ldc/`, and adds a release-packaging integrity regression.

## Product behavior
No production behavior change. The v0.12.74 source hierarchy and LDC single-click launch/focus behavior are preserved. v0.12.73 remains rollback until Windows acceptance passes.
