# Rush ID Maker v0.12.48 — Fixed Framing Viewport & Reprint Guard

## Purpose

Correct the two live operator failures that remained after v0.12.47: Step 3 preview viewport resizing/reflow during framing controls, and a Reprint path that could still bypass Step 3 and leave Step 4 without a usable preview.

## Changes

- Stable responsive `.framingCanvasStage` height with layout/paint containment.
- Canvas display dimensions derive only from stage bounds and template aspect ratio; zoom/pan/rotation do not size the viewport.
- `FRAMING_VIEWPORT` diagnostics record stage/canvas dimensions.
- Runtime `reprintReviewPending` guard blocks Step 4 until restored Reprint framing is reviewed/completed in Step 3.
- Missing historical custom-template definitions fall back to saved width/height as a one-time custom size.
- v0.12.47 eye-roll, Reprint hydration, Step 4 blocking errors, Diagnostic Monitor, processing and print mathematics are preserved.

## Validation

Full automated `npm test` passed, including preserved v0.12.47 contracts and the new `fixed-framing-viewport-reprint-guard-v0.12.48.test.js`. Windows UI acceptance and physical Epson L11050 / PrintFab validation remain required.
