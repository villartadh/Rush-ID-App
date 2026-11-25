# Rush ID Maker v0.12.77 - Backup Validation Path + Evidence Metadata + Settings UI Hotfix

## Fixed
- Validate Backup now opens at the exact backup folder created in the current app session.
- Selecting a parent that contains exactly one `Rush-ID-Maker-Backup-*` folder resolves safely to that backup.
- Selecting a parent with multiple backups is refused with an explicit instruction to select the intended backup folder.
- Missing-manifest errors now tell the operator to select the generated Rush ID Maker backup folder.
- LDC `manifest.json` and `gate-report.json` now record accepted baseline `0.12.75` instead of stale `0.12.73`.
- Backup & recovery Settings disclosure title/helper text now use a shared responsive layout with proper gap, wrapping and focus behavior.

## Safety boundary
Restore remains intentionally disabled. Backup folders may contain private customer/photo data and must not be included in support archives.

## Preserved
Accepted v0.12.75 organization, v0.12.69 UI/print behavior reference, layout/print/Auto Frame algorithms, History/Reprint and one-click LDC Launch / Focus remain protected.
