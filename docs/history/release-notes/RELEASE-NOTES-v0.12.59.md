# Rush ID Maker v0.12.59 — Auto Frame Joint Eye-Line / Head-Scale Optimization

## Purpose

Correct a repeatable Auto Frame weakness observed in live operator diagnostics. On a known near-square source, the old Auto Frame selected the target head ratio (0.42) at zoom 1.0, but source-boundary clamping left the output eye line at about 0.334 versus the 0.400 target, producing `CHECK`. Manual zoom near 1.23–1.25 could reach `PASS`, proving a valid automatic solution existed.

## Baseline

- **Accepted live-Windows rollback baseline:** v0.12.58.
- v0.12.58 confirmed Electron 44.2.0, sandboxed startup, native picker, YuNet, MODNet, framing controls/guides, 1800×1200 @ 300 DPI Step 4, print submission, and History → Reprint → Step 3 → Step 4 → Print.

## Changed

- Added `src/photo/auto-frame.js` with `planAutoFrameTransform()`.
- The optimizer searches the face-safe zoom range and derives desired X/Y pan from face center plus the target eye line.
- Every candidate is passed through the existing `constrainFramingPan()`, `calculateFramingCrop()`, and `evaluateFramingQuality()` production functions.
- Hard safety properties (face containment, resolution, head-size/headroom/centering ranges) dominate candidate ranking; within safe candidates the optimizer jointly minimizes eye-line error and head-scale error.
- Added an exact boundary-derived zoom candidate for cases where the top image boundary prevents the target eye line at the nominal head scale.
- Auto Frame now applies the optimizer-provided zoom and pan rather than always resetting to zoom 1.0 / fixed pan.
- Added `FRAMING` diagnostic telemetry for optimizer strategy, candidates evaluated, selected zoom/pan, eye line/error, face-height ratio and result status.
- Added `tests/auto-frame-joint-optimization-v0.12.59.test.js` and `npm run test:v0.12.59`.

## Regression evidence

Known square source (1263×1245, live YuNet geometry):

- old Auto Frame: eye line ~0.334, head ratio 0.42, `CHECK`;
- v0.12.59 automated result: zoom ~1.197, eye line 0.400, head ratio ~0.503, contained, 300-DPI resolution OK, `PASS`.

Known portrait source (1147×1371):

- v0.12.59 retains zoom ~1.0 because the target eye line is already geometrically feasible;
- eye line ~0.400 and `PASS`.

## Not changed

- Electron 44.2.0 / Node >=22.12.0 runtime baseline.
- Sandbox, context isolation, CSP, trusted IPC or permissions.
- YuNet face detection.
- MODNet / fallback / manual matte repair.
- Guide behavior and Step 3 viewport sizing.
- Package layout/pagination.
- Customer/job persistence or Photo Vault.
- History → Reprint routing.
- 4×6 sheet composition, cut guides, 1800×1200 / 300-DPI print math, or Windows/PrintFab print path.

## Windows acceptance

1. Run the same near-square portrait that previously produced Auto Frame `CHECK`.
2. Detect face/eyes locally, enter Step 3, and press Auto Frame.
3. Confirm the resulting eye line is near the 0.400 target and quality reaches `PASS` when the source permits.
4. Verify Auto Frame is stable after Fit, manual zoom/pan, rotate, Undo/Redo, and repeated Auto Frame clicks.
5. Complete Step 4 and print; verify 1800×1200 @ 300 DPI and unchanged physical output.
6. Run History → Reprint → Step 3, test Auto Frame again, continue to Step 4 and print.
7. Treat any PRELOAD / SECURITY / IPC_COMPUTE error, framing instability, or print/Reprint regression as a blocker.
