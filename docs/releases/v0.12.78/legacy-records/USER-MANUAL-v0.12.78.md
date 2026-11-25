# Rush ID Maker v0.12.78 - User Manual

## Purpose
v0.12.78 adds a one-click Automatic Test Gate to the Rush ID Maker Local Development Control (LDC). It is an engineering/test feature; the normal Photo -> Review -> Frame & Package -> Print workflow is unchanged.

## Requirements
- Windows 11 reference machine for the live Electron automation acceptance.
- Node.js >=22.12.0.
- Internet access on first dependency install if `node_modules` is not already present.
- The included one-click launcher installs/verifies Electron 44.2.0, Playwright Core 1.63.0 and the local face-engine requirements.
- Keep accepted v0.12.77 intact as rollback.

## Install and start
1. Extract the v0.12.78 source ZIP to a fresh folder.
2. Double-click `START-RUSH-ID-MAKER.bat`.
3. Wait for runtime, face-engine and protected-source preflight checks.
4. In LDC, confirm candidate v0.12.78, accepted baseline v0.12.77, protected source PASS and Automation driver READY.

## LDC controls
- **Run One-Click Automatic Test** - starts the mapped Playwright Electron journey and correlated evidence session.
- **Run Engineering Gate** - runs targeted engineering/regression contracts without the live UI journey.
- **Run Full Gate** - includes full historical regression and requests the live UI journey where supported.
- **Cancel Active Gate** - safely stops the active gate; remaining steps are not relabelled PASS.
- **Open evidence folder** - opens the settled session directory.
- **Mark visuals reviewed** - records the operator's local pixel-review attestation for screenshots/trace.
- **Create Support Archive** - creates the sanitized verified ZIP only when privacy/integrity and visual-review requirements are satisfied.
- **Launch / Focus Rush ID Maker** - normal one-click application launch/focus control retained from accepted releases.

## What the Automatic Test Gate does
The versioned v0.12.78 plan launches an isolated Rush ID Maker test instance and checks non-destructive renderer behavior including application/version visibility, workflow modes, Settings/Backup disclosure structure, Escape/focus restoration, Diagnostic Monitor expand/collapse and responsive viewport behavior. Every mapped step has an assertion and screenshot. Playwright tracing records a screen/DOM timeline. The automatic app uses a session-owned test profile rather than your production Rush ID Maker user data.

## Privacy and interaction recording
The gate records safe metadata such as control activation, focus changes, mouse coordinates, safe non-printable navigation keys, step/assertion status and timestamps. It does **not** store printable typed values, Admin PINs, clipboard contents, customer names or secret values. The v0.12.78 plan does not type customer data at all.

Screenshots and Playwright trace are different: pixels may contain information that text redaction cannot detect. Open the evidence folder and review the visuals before clicking **Mark visuals reviewed**. The support ZIP remains blocked while captured visuals are unreviewed.

## Evidence directory
A Windows automatic session should contain files such as:
- `manifest.json`
- `gate-report.json` and `gate-report.md`
- `automation-report.json`
- `automation/interactions.ndjson`
- `automation/screenshots/*.png`
- `automation/playwright-trace.zip`
- `automation/app-runtime/` when app logs are available
- `commands/`
- `interactions.ndjson`
- `visual-review.json` after operator approval

The run-owned `sandbox-user-data` directory must be absent after successful cleanup.

## What is not automated in v0.12.78
- Windows native file picker, folder picker and print dialog.
- Real customer photo processing as an automatic fixture.
- Admin PIN entry.
- Physical printer output and measured dimensions.
- Windows OS-level 100%/125%/150% display scaling; viewport resizing is not a substitute for DPR/OS scaling.

These cases remain human/device checks when a release requires them.

## Support sharing
Only share the sanitized support ZIP after it reports privacy/integrity PASS and after visual evidence is reviewed. Do not share customer backup folders, private photos or raw credentials.

## Recovery
If the candidate fails, keep its session evidence for diagnosis, close it, and return to accepted v0.12.77. Never overwrite the accepted folder with candidate files.
