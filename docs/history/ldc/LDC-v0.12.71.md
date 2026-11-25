# Rush ID Maker Local Development Control (LDC) — v0.12.71

## Change purpose
v0.12.71 is a Windows runtime reliability hotfix for the LDC plus the first one-click launcher release. It does not change accepted production `src/` behavior.

## Root cause corrected
The v0.12.70 LDC reused `process.execPath` to execute Node regression scripts. Inside Electron that value is Electron, not Node. The Windows child could therefore print test output but remain alive as an Electron process, leaving the awaited gate command unresolved.

## Execution boundary
```text
LDC Electron main process
        ↓
resolveNodeExecutable()
        ├─ RUSH_ID_NODE_EXE
        ├─ npm_node_execpath
        └─ node.exe fallback on Windows
        ↓
Node regression child process (NOT electron.exe)
```

`npm.cmd` remains the explicit Windows runner for the full historical suite. `.cmd/.bat` commands use a shell only where required; direct Node execution does not add a shell wrapper.

## Fail-safe process control
Each targeted command has a bounded timeout. On Windows a timed-out/canceled process is terminated as a tree with `taskkill.exe /PID <pid> /T /F`. If the child still does not emit `close`, the runner settles the command after a short grace period rather than leaving the LDC permanently busy.

## Cancellation
The LDC exposes **Cancel Active Gate** through narrow IPC backed by an `AbortController`. Cancellation:
- stops the active child command,
- marks unrun phases CANCELED,
- still runs run-owned cleanup,
- still writes the gate report and manifest,
- leaves evidence available for diagnosis.

## Live session visibility
The UI now populates session ID, result=`RUNNING`, and evidence path at session creation rather than waiting for the entire gate to finish. Runtime runner and phase events are streamed to the monitor.

## Conflict prevention
`Launch Rush ID Maker` is disabled/rejected while a gate is active. This prevents an operator from introducing a second application workload during a controlled verification session.

## Single launcher
`START-RUSH-ID-MAKER.bat` is the sole user-facing bootstrap file. It invokes `tools/bootstrap-launch.ps1`, which performs safe prerequisite/setup checks and starts the LDC with `RUSH_ID_AUTO_LAUNCH_APP=1` and an explicit `RUSH_ID_NODE_EXE`. The LDC then launches the main application itself, preserving one orchestration owner.

## Protected baseline
The complete v0.12.69 `src/` hash manifest remains the blocking G0/G2 contract. v0.12.70 is not promoted because the Windows gate did not settle. v0.12.69 remains accepted rollback.
