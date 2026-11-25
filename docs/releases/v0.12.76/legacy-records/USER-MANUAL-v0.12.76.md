# Rush ID Maker v0.12.76 - User Manual

## Starting the application
Extract the release into a fresh folder and double-click `START-RUSH-ID-MAKER.bat`. Keep v0.12.75 intact until this candidate is accepted.

## Creating a local backup
1. Open **Settings**.
2. Expand **Backup & recovery**.
3. Click **Create backup**.
4. Unlock Administrator access when requested.
5. Choose a secure folder you control.
6. Wait for **Backup created and verified**.

The backup captures Rush ID Maker managed history, privacy/Admin state, encrypted photo-vault files, printer profiles, custom templates, package presets and local workflow/layout preferences. Logs, caches, models and unrelated Electron profile data are excluded.

## Validating a backup
1. Open **Settings -> Backup & recovery**.
2. Click **Validate backup**.
3. Select the Rush ID Maker backup folder.
4. A valid backup reports its file count, total size and source app version.

## Important recovery boundary
**Restore is not available in v0.12.76.** This release intentionally proves backup completeness and integrity before any destructive recovery action is introduced. Some encrypted records use Windows OS-backed encryption and may depend on the Windows account/profile that created them. Keep backup folders private and secure.

## Diagnostics
The Diagnostic Monitor records whether backup creation/validation succeeded, counts and sizes, but should not record the chosen destination path. Use the LDC support archive for technical support; do not place private backup folders inside it.
