# Rush ID Maker v0.12.35 — Current State

## Change

Fixed the diagnostic console resetting visually after **Start New Job**. The main process continues to own one application-session log, while the renderer now preserves its renderer session identifier and hydrates the visible console from the current main-process session log after reload.

## Behavior

- Start New Job may still reload the renderer to establish a clean job UI.
- The main application process does not restart.
- The current application session log is retained and displayed again after reload.
- Older application sessions from the same daily log file are excluded from the visible session console.
- The persistent log remains append-only unless the operator explicitly chooses Clear.

## Validation

- Full `npm test` suite: PASS.
- New regression: `tests/continuous-session-log-new-job-v0.12.35.test.js`.
- Existing continuous-session-log contract: PASS.
- Step 2 ↔ Step 3 preview synchronization contract: PASS.
- JavaScript syntax checks: PASS.

## Physical validation

A fresh physical 4×6 print test on v0.12.35 is still required. The print raster/layout mathematics were not intentionally changed by this release.
