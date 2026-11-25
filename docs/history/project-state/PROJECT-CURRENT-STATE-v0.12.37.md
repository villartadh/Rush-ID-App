# Rush ID Maker — Project Current State v0.12.37

## Release focus
Step 2 Review preview interaction refinement.

## Changes
- Zoom scales the image surface only; the preview stage/layout does not enlarge.
- Left-mouse drag in Pan mode supports both horizontal and vertical movement.
- Pan is bounded to the visible preview stage.
- Background removal and Include/Exclude correction remain non-destructive.
- Existing four-step workflow, template/package synchronization, continuous diagnostics, and printing contracts are preserved.

## Validation
- Full `npm test` suite passes.
- Physical print validation remains required on the Epson L11050 before final hardware acceptance.
