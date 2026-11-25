# Rush ID Maker v0.12.79 - User Manual

## Purpose
v0.12.79 preserves the accepted Rush ID Maker operator workflow and the proven one-click Playwright/Electron Automatic Test Gate while fixing release-metadata drift.

## Start
Keep v0.12.77 as rollback. Extract the v0.12.79 source ZIP and double-click `START-RUSH-ID-MAKER.bat`. The launcher verifies Node/npm, Electron, local face-engine prerequisites, preflight and starts the LDC/application.

## LDC
Confirm **Candidate v0.12.79**, **Accepted baseline v0.12.77**, protected source PASS and Automation driver READY. Use **Run One-Click Automatic Test** for the mapped non-destructive acceptance journey. Do not manually operate the automated app during the run.

## Automatic evidence
The isolated Playwright run records safe control/focus/navigation metadata, screenshots, trace and runtime logs under one session ID. Printable typed text, Admin PINs, clipboard contents, customer names/photos, credentials and secrets are not stored as interaction values. Visual pixels require operator review before archive inclusion.

## Release-metadata checks
The app header must show **v0.12.79 - Release Metadata Synchronization + Automatic Test Gate Hardening** using the application's displayed dash styling. The automatic journey also rejects stale v0.12.76/v0.12.77 release wording and checks the Backup & recovery restore notice is version-neutral.

## Backup & recovery
Create Backup and Validate Backup behavior from accepted v0.12.77 is preserved. Restore is intentionally disabled until a separately accepted restore release. Backup folders may contain private customer information and must not be uploaded as support evidence.

## Print testing
Routine future automated print testing will use Print-to-PDF/PDF inspection. Physical Epson + USB-camera testing remains a future higher-level hardware gate for device-sensitive changes. A software print request is never proof of correct physical output.

## Support archive
After the gate settles, review visuals, mark them reviewed, then use **Create Support Archive**. Upload only the sanitized support ZIP and checksum when requested.

## Rollback
If v0.12.79 fails acceptance, preserve its evidence, close it, and return to accepted v0.12.77.
