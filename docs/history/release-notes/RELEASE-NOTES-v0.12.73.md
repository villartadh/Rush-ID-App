# Rush ID Maker v0.12.73 — Launch/Focus Recovery Hotfix

## Defect
During Windows acceptance of v0.12.72, the LDC displayed **Rush ID Maker already running** even though no visible Rush ID Maker window was available. Session `LDC-20260927063840-10BA58` otherwise completed the Targeted Gate successfully.

## Root cause
The LDC treated its `ChildProcess` object's `killed` flag as proof that Rush ID Maker was still running. That flag is not a reliable application/window-liveness contract.

## Fix
- Main app now owns a single-instance lock.
- A second launch request restores/shows/focuses the existing main window, or recreates it if necessary.
- LDC always issues a **launch-or-focus** request instead of blocking on stale child state.
- LDC no longer reports the stale “already running” message.
- Button label is now **Launch / Focus Rush ID Maker**.
- v0.12.72 privacy/admin service-boundary hardening is retained unchanged except for the main-process launch/focus recovery code.

## Acceptance
Windows human acceptance remains required.
