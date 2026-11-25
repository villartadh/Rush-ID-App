# Rush ID Maker v0.12.71 - User / Developer Manual

## Audience
Developer/operator testing and maintaining Rush ID Maker on the Windows reference machine.

## Normal startup
1. Extract the v0.12.71 source release to its own folder.
2. Keep the accepted v0.12.69 folder untouched.
3. Double-click **`START-RUSH-ID-MAKER.bat`**.
4. Wait for first-run setup if dependencies/models are missing.
5. The LDC should open and request the Rush ID Maker app to launch.

## What the launcher checks
- Node.js and npm availability.
- npm dependencies only if missing.
- Electron runtime compatibility and binary presence.
- local face-engine setup only when missing.
- source/preflight integrity.
- bootstrap diagnostics under `.ldc\bootstrap\`.

If startup fails, read the displayed bootstrap log path. Do not copy `node_modules` or `.face-engine` from another release as an undocumented workaround.

## LDC screen
The LDC shows:
- accepted baseline,
- current candidate,
- protected production-source state,
- G0-G7 gate status,
- Targeted / Full Gate controls,
- Cancel Active Gate,
- live gate monitor,
- latest evidence session,
- support archive controls.

## Run Targeted Gate
1. Close the main Rush ID Maker app if you want the cleanest test session.
2. Click **Run Targeted Gate**.
3. Session ID and evidence path should appear immediately.
4. Result should show RUNNING while commands execute.
5. The monitor should display the resolved Node runner and phase/command progress.
6. The gate should continue past the v0.12.69 PASS line and settle.
7. Successful automation ends **PENDING HUMAN**, not PASS, until Windows UAT is reviewed.

## Cancel Active Gate
While a gate is running, click **Cancel Active Gate**. The current child process is terminated, cleanup is attempted, and the session should settle as **CANCELED** with evidence retained.

## Launch Rush ID Maker
The launch control is unavailable/rejected during an active gate. After settlement it can launch the app normally. The one-click launcher can also request one controlled auto-launch at startup.

## Evidence
Each session is under `.ldc\sessions\<session-id>\` and contains the gate report, manifest, safe interaction metadata and command logs. A settled session can be exported with **Create Support Archive**.

## Privacy
Printable keys, typed values, clipboard contents, credentials, secrets and customer images are not intentionally collected into LDC interaction evidence. Screen recordings remain an explicit operator-reviewed artifact.

## Recovery
If v0.12.71 does not work on Windows, preserve its folder and evidence for diagnosis and return to the intact v0.12.69 accepted baseline. Do not modify v0.12.69 in place.
