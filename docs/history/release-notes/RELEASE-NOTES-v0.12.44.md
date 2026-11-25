# Rush ID Maker v0.12.45 — Framing Constraint Enforcement

## Purpose

This release addresses the operator-test finding that the framing workspace could be manually moved into excessively zoomed or invalid ID-photo compositions even though the framing-quality system could identify problems.

## Changes

- Added template-derived face-safe zoom limits using the configured head-size range.
- Added face-safe pan constraints for face containment, horizontal centering, headroom, and detected eye-line tolerance.
- Recalculate pan limits whenever zoom changes.
- Unified slider, +/- buttons, mouse wheel, and drag behavior through the same framing constraints.
- Added a blocking `ADJUST` state for the Step 3 → Print progression when a detected/selected face is being used and the current crop fails required framing checks.
- Added regression coverage for extreme zoom and pan attempts.
- Preserved the existing 4×6 / 1800×1200 / 300 DPI / 6 × 2×2-inch print baseline.
- Preserved MODNet/GrabCut and the existing local face-detection pipeline.

## Not changed

- No P3M-Net integration.
- No physical print mathematics changes.
- No PrintFab workflow changes.
- No business/pricing features.

## Regression target

Repeat the v0.12.43 operator test that produced excessive zoom and pan. The operator should no longer be able to reach an invalid face-safe crop through the normal zoom/pan controls.
