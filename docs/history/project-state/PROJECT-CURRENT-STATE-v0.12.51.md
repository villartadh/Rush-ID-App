# Rush ID Maker — Project Snapshot v0.12.51

Current release candidate: **v0.12.51 — Guide Toggle Consistency & Visual Refinement**.

## Accepted stable baseline

v0.12.50 is the latest operator-confirmed stable baseline. Live Windows diagnostics confirmed encrypted Photo Vault storage, YuNet face detection, MODNet background removal, stable Step 3 framing, populated Step 4 preview, software print submission, and History → Reprint routing through Step 3 before Step 4.

## v0.12.51 change

The operator reported that Step 2 guides could appear after analysis even when the Step 2 checkbox was unchecked, and that Step 3 guide visibility was not reliably toggleable when guides were present. The root cause was shared guide state plus a render-time assignment in Step 3 that copied the Step 3 checkbox back into application state. Because Step 3's checkbox defaulted checked, ordinary renders could override Step 2's unchecked choice.

v0.12.51 separates Step 2 review-guide visibility from Step 3 framing-guide visibility. Rendering is now state-driven; face analysis only updates geometry and never forces guide visibility. Step 3 adds a visible toolbar guide toggle synchronized with the advanced checkbox. On-screen guide strokes are reduced for a cleaner portrait view.

## Validation

Full automated `npm test` passes through v0.12.51. Windows operator acceptance is required before promoting v0.12.51 over the accepted v0.12.50 baseline.

## Observation retained for follow-up

The v0.12.50 live log showed a Reprint session move from one package item/one sheet to two items/two sheets after a package-item generation action. It is not yet known whether this was intentional operator input or duplicate-package behavior, so v0.12.51 does not alter package semantics.

## Next action

Run the focused guide acceptance checklist first. If it passes, investigate the Reprint package-item observation separately without changing accepted framing/print behavior.
