# Rush ID Maker v0.12.71 — Windows LDC Gate Reliability Hotfix + Single Launcher

## Purpose
Correct the Windows LDC failure observed in v0.12.70 where **Run Targeted Gate** could remain stuck after printing a PASS line from the v0.12.69 frozen-contract test. This release also adds the requested one-click Windows launcher. The accepted production `src/` behavior remains hash-identical to v0.12.69.

## Confirmed v0.12.70 defect
The v0.12.70 gate runner launched Node regression scripts with `process.execPath`. In CLI execution this resolves to `node.exe`, but inside the Electron LDC it resolves to `electron.exe`. On Windows the test script could print PASS while the Electron child process remained alive, preventing the gate promise from settling. The UI therefore stayed on **Running targeted controlled gate…** and the latest session/result panel remained incomplete.

## Fixes
- Added explicit Node-runner resolution for Electron/Windows using `RUSH_ID_NODE_EXE`, `npm_node_execpath`, or `node.exe` fallback.
- Regression scripts no longer use Electron's `process.execPath` when the LDC is running under Electron.
- Added bounded command timeouts and Windows child-process-tree termination through `taskkill /T /F`.
- Added **Cancel Active Gate** and cancellation-aware evidence/reporting.
- Session ID, result=`RUNNING`, and evidence path now appear as soon as the session is created.
- Gate monitor now reports phase transitions and the resolved runtime runner.
- `Launch Rush ID Maker` is disabled/rejected while a gate is active to avoid mixed test state.
- Failed/canceled sessions retain their evidence directory for diagnosis.

## One-click launcher
Added **`START-RUSH-ID-MAKER.bat`** as the single user-facing launcher. It calls the internal bootstrap helper to:
- locate the project regardless of folder location,
- validate Node/npm,
- install npm dependencies only when missing,
- verify/install the Electron runtime when required,
- prepare the local face engine only when missing,
- run runtime and protected-source preflight checks,
- write a bootstrap diagnostic log under `.ldc/bootstrap/`,
- launch the LDC,
- request controlled auto-launch of the Rush ID Maker app.

## Protected production contracts
The v0.12.69 production `src/` tree remains protected by SHA-256 manifest. No intentional changes are made to photo import, YuNet/MODNet, framing, Auto Frame, PASS/CHECK/ADJUST, CHECK Return/Escape/Override, package/layout, 4×6 raster generation, printing, History/Reprint, Settings/accessibility, or viewport/DPR telemetry.

## Release state
**Candidate / not accepted** until Windows v0.12.71 UAT passes. v0.12.70 is preserved as a failed/superseded candidate for traceability; v0.12.69 remains the accepted rollback baseline.
