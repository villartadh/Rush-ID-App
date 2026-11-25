# Rush ID Maker v0.12.70 — LDC User Manual

## Audience
Developer/operator responsible for controlled Rush ID Maker testing on Windows.

## Prerequisites
Use the exact v0.12.70 source folder. Keep v0.12.69 untouched as rollback. Install Node/Electron and the local face engine according to `FRESH-INSTALL-GUIDE.md`.

## Start the LDC
```powershell
npm run ldc
```

The LDC shows:
- accepted baseline,
- current candidate,
- protected-source status,
- G0–G7 gates,
- Automatic Test Gate controls,
- live gate monitor,
- latest evidence session.

## Verify the protected baseline
Click **Verify v0.12.69 protected baseline**. A healthy v0.12.70 LDC Foundation should show PASS with identical expected/actual file counts and zero failures. If it fails, do not run or accept downstream development until the unexpected production-source change is understood.

## Run Targeted Gate
Click **Run Targeted Gate**. It verifies setup, the frozen v0.12.69 contract, v0.12.70 LDC tests, LDC UI contract and cleanup. A clean run ends as **PENDING HUMAN** because Windows UAT remains outstanding.

## Run Full Gate
Click **Run Full Gate** to add the complete historical `npm test` suite. This can take longer. A failed test blocks promotion.

## Evidence
After a gate settles, the LDC displays a session ID and evidence folder. Open it with **Open evidence folder**. Expected files include `manifest.json`, `interactions.ndjson`, `gate-report.json`, `gate-report.md` and `commands/` logs.

## Create Support Archive
After a settled gate, click **Create Support Archive**. The LDC scans text evidence for common unredacted secret patterns, creates a ZIP under `.ldc/support/`, and writes a SHA-256 sidecar. The support ZIP is separate from source and handoff release archives.

## Privacy
The LDC does not record printable key values or typed field values. Sensitive fields are redacted. Clipboard contents, customer photos, screenshots and video are not auto-collected. If you separately provide a recording or screenshot, review it visually before sharing.

## Launch Rush ID Maker
Click **Launch Rush ID Maker** for a short smoke test. This launches the normal application using the same source package. v0.12.70 LDC Foundation intentionally does not alter production `src/` logic.

## Failure recovery
- Protected source FAIL: stop; compare against the accepted v0.12.69 baseline.
- Test FAIL: keep the candidate/evidence unchanged; fix in a new version if already distributed.
- Support archive BLOCKED: inspect the reported privacy finding, remove/redact the source evidence through the supported workflow, rerun the gate/session, then export again.
- LDC will not launch: run `npm run check:runtime`, `npm run electron:install`, then retry.

## Windows acceptance
Follow `UI-ACCEPTANCE-CHECKLIST-v0.12.70.md`. v0.12.70 is not accepted solely because automated tests pass.
