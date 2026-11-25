# Release Notes — v0.12.47 — Framing & Reprint Preview Fixes

## Purpose

This controlled release fixes the Step 3 Photo Framing & Adjustments state drift seen in operator testing and corrects the Reprint workflow so historical jobs return to Step 3 before Step 4 print-preview generation. It also normalizes YuNet eye-line roll so anatomically reversed eye labels cannot appear as an approximately 180° tilt.

## Fixes

- Removed render-time Step 3 transform mutation.
- Stopped recommended minimum zoom from being forced into persistent editor state; safe max zoom remains constrained.
- Zoom controls preserve pan.
- Normalized YuNet eye-roll and added Auto Frame roll-tolerance dead-zone.
- Reprint restores historical assets/framing/package and opens Step 3 first.
- Step 4 preview now explicitly generates/validates the 4×6 raster and shows blocking errors instead of an empty preview.
- Added REPRINT and PACKAGE_PREVIEW diagnostic lifecycle entries.

## Validation

`npm test` passed in full, including all prior regressions and `tests/framing-reprint-preview-fixes-v0.12.47.test.js`. Windows operator and physical printer acceptance are still required.

## Printing baseline retained

4×6 inch · 1800×1200 px · 300 DPI · six 2×2-inch IDs · Windows print dialog / existing PrintFab workflow.
