# Rush ID Maker v0.12.71 — Windows LDC Hotfix + Single Launcher Acceptance Checklist

## Goal
Verify the exact v0.12.70 failure is fixed on Windows and validate the new one-click launcher without repeating already accepted production UI/print tests.

## UAT-071-01 — One-click startup
1. Keep v0.12.69 unchanged as rollback.
2. Extract v0.12.71 to a new folder. A folder path containing spaces is preferred for this test.
3. Double-click **`START-RUSH-ID-MAKER.bat`**.

Expected:
- first-run setup executes only when required,
- bootstrap failures show a clear error and log path,
- LDC opens,
- Rush ID Maker is auto-launched once,
- `.ldc/bootstrap/bootstrap-*.log` exists,
- a second launcher run skips already-installed setup work.

## UAT-071-02 — LDC protected baseline
Expected:
- candidate shows v0.12.71,
- accepted baseline shows v0.12.69,
- protected production src = **PASS**,
- expected/actual protected file count is 55/55 with 0 failures.

## UAT-071-03 — Targeted gate settlement (regression for reported failure)
1. Close the auto-launched Rush ID Maker app if desired; keep LDC open.
2. Click **Run Targeted Gate**.
3. Do not click Launch Rush ID Maker while the gate is active.

Expected:
- latest session ID appears immediately,
- result shows **RUNNING** while active,
- evidence path appears immediately,
- monitor reports resolved Node runner and phase progress,
- v0.12.69 frozen-contract test reports PASS and the gate **continues** rather than hanging,
- v0.12.70 foundation regression PASS,
- v0.12.71 Windows runner regression PASS,
- v0.12.71 single-launcher regression PASS,
- LDC UI contract PASS,
- CLEANUP PASS,
- REPORT PASS,
- overall settles to **PENDING HUMAN**.

If the gate remains RUNNING for more than a few minutes after a targeted command has printed PASS, record FAIL and send the support evidence.

## UAT-071-04 — Cancel path
1. Start a gate.
2. Click **Cancel Active Gate** while a command is running.

Expected:
- active child command/process tree is terminated,
- gate settles as **CANCELED** rather than hanging,
- run-owned temporary data is cleaned,
- session report/evidence remains available.

## UAT-071-05 — Conflict prevention
During an active gate, **Launch Rush ID Maker** should be disabled or rejected. After the gate settles, launching the app should work again.

## UAT-071-06 — Evidence/support archive
- Open evidence folder.
- Confirm `manifest.json`, `interactions.ndjson`, `gate-report.json`, `gate-report.md`, and `commands/` exist.
- Create Support Archive after the session settles.
- Confirm ZIP and SHA-256 sidecar are created.

## UAT-071-07 — Short production smoke
Use a non-private test photo and reach Step 3. No physical print is required because `src/` is unchanged. Any visible production regression blocks acceptance.

## Report back
Send the latest support ZIP plus a short screen recording of UAT-071-03 (and UAT-071-04 if convenient). A simple `UAT-071-01..07 PASS/FAIL` summary is sufficient.
