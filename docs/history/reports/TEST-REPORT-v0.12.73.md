# Rush ID Maker v0.12.73 - Engineering Test Report

**Release:** 0.12.73  
**Title:** Launch/Focus Recovery Hotfix + Privacy/Admin Recovery Hardening  
**Date:** 2026-09-27  
**Status:** Candidate / PENDING HUMAN

## Defect evidence
Windows acceptance of v0.12.72 session `LDC-20260927063840-10BA58` completed its Targeted Gate but the LDC displayed `Rush ID Maker already running.` while no usable Rush ID Maker window was visible.

## Root cause
The LDC used the Node `ChildProcess.killed` flag as an application-running truth source. That flag indicates whether a kill signal was sent; it is not a reliable visible-window or application-liveness contract.

## Corrective design
- The Rush ID Maker main process owns a single-instance lock.
- Repeated launch requests generate Electron `second-instance` events.
- The existing main window is restored, shown and focused.
- If the instance exists without a usable main window, the main process recreates it.
- The LDC never blocks launch based on the stale child `killed` flag.
- The operator action is labelled `Launch / Focus Rush ID Maker`.

## Automated results
- Syntax checks: PASS.
- v0.12.73 focused launch/focus tests: PASS.
- v0.12.72 privacy/admin tests: PASS.
- Complete historical `npm test` suite: PASS.
- Pilot/LDC preflight: PASS with 0 required failures; local model/Electron binaries remain clean-container advisories.
- Targeted Gate session `LDC-20260927065127-27B27D`: automated phases PASS; PENDING HUMAN.
- Full Gate session `LDC-20260927065137-E87E20`: automated phases PASS; PENDING HUMAN.
- Engineering support archive SHA-256: `c891af55aa8e59b31965a508b1f1945c84af6903dbeacbfa530fb22cb57b6f45`.

## Production protection
The v0.12.72 privacy/admin changes remain within the already authorized three-file production scope relative to accepted v0.12.71. Renderer, preload, layout, print, framing, package and frozen UI files remain protected by the scoped-source gate.

## Remaining acceptance
Windows operator acceptance must prove: open when absent; focus when already open; reopen after close; no duplicate visible main windows; Settings/Admin/Privacy smoke; support archive creation.
