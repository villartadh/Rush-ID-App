# Rush ID Maker v0.12.72 - User / Developer Manual

## Release
**Privacy/Admin Service Boundary & Recovery Hardening**

## Audience
Operator/developer performing controlled Windows acceptance or maintaining the v0.12.72 candidate.

## Important baseline rule
Keep accepted **v0.12.71** intact as rollback. Do not install v0.12.72 over it and do not modify an already distributed candidate in place.

## One-click startup
1. Extract the v0.12.72 source release to a separate folder.
2. Double-click **`START-RUSH-ID-MAKER.bat`**.
3. Allow first-run setup to complete if dependencies/models are missing.
4. The Local Development Control (LDC) should open and request one controlled main-app launch.

The launcher checks Node/npm, project dependencies, Electron availability, local face-engine/model setup, source/preflight integrity, and writes bootstrap diagnostics under `.ldc\bootstrap\`.

## Expected LDC identity
The LDC should show:
- Candidate: **v0.12.72 - Privacy/Admin Service Boundary & Recovery Hardening**.
- Accepted engineering baseline: **v0.12.71**.
- Production behavior reference: **v0.12.69**.
- Protected production source: **PASS**.
- **53 unchanged baseline files**.
- **3 authorized scoped changes**.
- **0 failures**.

If any source failure appears, stop the test and preserve the LDC evidence.

## Targeted Gate
1. Close the main Rush ID Maker window for a clean gate run if desired.
2. Click **Run Targeted Gate**.
3. Do not cancel the primary acceptance run.
4. Session ID and evidence path should appear immediately.
5. The monitor should run the inherited v0.12.69/v0.12.70/v0.12.71 checks followed by four v0.12.72 checks.
6. Cleanup and report phases must pass.
7. Correct automated settlement is **PENDING HUMAN**.

`PENDING HUMAN` is not a defect. It means Windows/operator acceptance has not yet been promoted into the release record.

## Main application smoke
After the gate settles, click **Launch Rush ID Maker** if needed.

Confirm the normal four-step workflow is present:
1. Photo
2. Review
3. Frame & Package
4. Print

This release does not intentionally change framing, package layout, print preview, 4x6 raster generation, History/Reprint UI, or the v0.12.69 quality-confirmation behavior. Report any visual or workflow change as a regression.

## Settings & administration smoke
Open **Settings & administration** and inspect:
- Administrator access
- Privacy & data management

Confirm both sections load and the current retention setting can be viewed without a Diagnostic Monitor error. Existing administrator unlock/status behavior should remain usable.

### Safety rule for acceptance
Do **not** delete real customer data during UAT. Automated fixtures already cover delete/retention failure paths. If an export smoke is desired, use only a disposable test job and an operator-controlled temporary destination.

## Privacy behavior in v0.12.72
The application now routes protected privacy operations through `PrivacyOperationsService`:

- privacy-setting changes require Admin authorization;
- job deletion attempts photo-asset removal before deleting history metadata;
- asset-removal failure blocks destructive progression;
- partial retention/deletion outcomes are reported instead of silently treated as success;
- manual and startup retention use the same policy implementation;
- job export produces `job.json` plus `export-manifest.json` documenting included/unavailable assets;
- diagnostic logs do not intentionally record the selected export destination path.

The visible renderer/preload privacy/admin API remains unchanged.

## Diagnostic Monitor
The main app retains the persistent Diagnostic Monitor with Clear, Copy All and Save Log behavior. Use it to check for runtime errors during the main-app and Settings smoke. Customer photos, credentials and secrets should not be copied into issue reports unnecessarily.

## LDC evidence and support archive
Each controlled session is stored under:

`.ldc\sessions\<session-id>\`

A settled session should contain:

- `manifest.json`
- `interactions.ndjson`
- `gate-report.json`
- `gate-report.md`
- `commands\`

Click **Create Support Archive** after the Targeted Gate. The LDC creates a separate support ZIP and SHA-256 sidecar. Upload remains an operator action.

## What does not need to be repeated for this release
Unless a regression is observed, v0.12.72 does not require a new:

- 125%/150% scaling acceptance run;
- CHECK dialog Return/Escape/Override acceptance run;
- physical printer measurement run.

Those product files are outside the authorized change scope and remain hash-protected/inherited from accepted evidence.

## Recovery and rollback
If v0.12.72 fails:

1. Do not repair the distributed candidate in place.
2. Save the support ZIP, diagnostic log and screenshot/recording.
3. Keep the failed candidate folder for diagnosis.
4. Return to intact accepted **v0.12.71** for engineering operation.
5. If the failure concerns inherited production workflow behavior, also retain the v0.12.69 acceptance evidence as the production reference.
6. Issue any correction as a new version.

## Acceptance report-back
Send:

- the v0.12.72 support ZIP;
- its `.sha256.txt` sidecar;
- screenshots or recording showing scoped protection, settled Targeted Gate, and Settings privacy/admin smoke.

The candidate is promoted only after this evidence is reviewed and a v0.12.72 acceptance record is created.
