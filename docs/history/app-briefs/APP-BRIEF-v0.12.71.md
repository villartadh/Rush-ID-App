# Rush ID Maker v0.12.71 — App Brief

## Release title
**Windows LDC Gate Reliability Hotfix + Single Launcher**

## Accepted starting point
- Accepted/rollback baseline: **v0.12.69**
- Failed/superseded candidate: **v0.12.70**
- New candidate: **v0.12.71**
- Production `src/`: must remain hash-identical to accepted v0.12.69.

## Problem
On the Windows reference machine, v0.12.70 LDC Targeted Gate printed the v0.12.69 regression PASS line but did not advance or settle. The test runner incorrectly treated Electron's executable as the Node runner. Operators also requested a single double-click launcher rather than a multi-command startup sequence.

## Requirements
- **R071-01:** Node regression scripts must execute under Node, never Electron, when invoked from the Electron LDC.
- **R071-02:** Targeted commands must have bounded timeout and process-tree termination.
- **R071-03:** Operator must be able to cancel an active gate safely.
- **R071-04:** Active session ID/path/result must be visible before gate completion.
- **R071-05:** Main-app launch must not be allowed during an active gate.
- **R071-06:** One double-clickable Windows launcher must perform safe setup/preflight and launch LDC + app.
- **R071-07:** Bootstrap and test failures must produce diagnostic evidence and fail safely.
- **R071-08:** v0.12.69 production `src/` contracts must remain unchanged.

## Acceptance
Engineering tests must pass first. Final acceptance requires Windows proof that the exact reported hang is gone, cancellation settles, and the one-click launcher works from a fresh/moved folder.
