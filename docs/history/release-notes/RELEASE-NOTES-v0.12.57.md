# Rush ID Maker v0.12.57 — Runtime Workflow Regression Harness

## Purpose

Turn the repeatedly live-tested Photo → Review → Package/Framing → Print and History → Reprint → Step 3 → Step 4 contracts into a repeatable automated runtime-style regression harness without changing the accepted production workflow.

## Baseline

- **Accepted live-Windows rollback baseline:** v0.12.56.
- v0.12.56 passed live Windows acceptance with Electron sandboxing, trusted compute IPC, coalesced metadata persistence, Photo Vault/history, YuNet, MODNet, framing/Auto Frame, 1800×1200 / 300-DPI Step 4 preview, print submission, and Reprint.

## Added

- `tests/support/runtime-workflow-harness-v0.12.57.js`
  - drives the real workflow-state, job-session, package-preset, layout, PrintEngine, and PrintJob modules;
  - models the restored-Reprint Step 3 review gate;
  - validates package invalidation of downstream workflow state;
  - validates one print raster page per computed 4×6 sheet.
- `tests/fixtures/runtime-workflow-scenarios-v0.12.57.json`
  - six 2×2 photos → one sheet;
  - nine 2×2 photos → two sheets;
  - representative mixed-size package → one sheet.
- `tests/runtime-workflow-regression-v0.12.57.test.js`
  - runs the full simulated operator transition sequence;
  - verifies the Reprint Step 3 gate before Step 4;
  - verifies package mutation invalidates Package/Print completion;
  - anchors the harness to the live renderer contracts for Reprint routing, fixed 300-DPI 4×6 raster math, Step 4 preview telemetry, and submitted sheet-count telemetry.
- `npm run test:v0.12.57` and inclusion in the full `npm test` chain.

## Historical test maintenance

- The v0.12.56 persistence regression now accepts v0.12.56+ package versions while continuing to enforce the exact persistence behavior introduced in v0.12.56.

## Not changed

- Electron sandbox/security posture.
- Customer persistence behavior introduced in v0.12.56.
- YuNet/MODNet behavior.
- Step 2/Step 3 guide behavior.
- Framing/Auto Frame mathematics.
- Package layout engine behavior.
- History → Reprint routing.
- Clean 4×6 preview/output behavior.
- 4×6 / 1800×1200 / 300-DPI print mathematics.
- Windows / PrintFab print path.

## Automated validation

Run:

```powershell
npm test
```

The v0.12.57 harness reports:

```text
six-up-2x2-single-sheet: 6 photos -> 1 sheet -> 1 print page
nine-up-2x2-two-sheets: 9 photos -> 2 sheets -> 2 print pages
mixed-package-single-sheet: 6 photos -> 1 sheet -> 1 print page
reprint: Step 3 review gate -> print -> complete
invalidation: package mutation clears Step 3/4 completion
```

The complete regression suite passes through `test:v0.12.57`.

## Windows operator acceptance

This release is primarily test infrastructure, but the executable baseline must still be smoke-tested:

1. Launch v0.12.57 and confirm sandboxed startup with no PRELOAD / SECURITY / IPC_COMPUTE error.
2. Run one representative Photo → Review → Step 3 → Step 4 → Print job.
3. Confirm Step 4 remains 1800×1200 at 300 DPI and the physical/Windows print path still opens/submits normally.
4. Run History → Reprint and confirm it opens Step 3 first, then Step 4 after review.
5. Treat any production behavior difference from v0.12.56 as a blocker; v0.12.56 remains the rollback baseline until acceptance.
