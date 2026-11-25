# v0.12.25 Test Report — Reprint Source/Processed Fidelity

## Purpose

Correct the reprint workflow so an archived job restores its encrypted original source photo separately from its processed cutout/result. This preserves the ability to edit the original again while retaining the processed image used for the prior print.

## Changes validated

- History asset metadata now records `sourceMime` and `processedMime`.
- Reprint reads the `source` and `processed` vault assets independently.
- The original source is restored into `state.sourceImage` when available.
- The processed result is restored into `state.processedImage` when available.
- Existing historical jobs that only have a processed asset remain reprintable through a backward-compatible fallback.
- Reprint is enabled when either encrypted source or processed asset exists.
- Printing implementation was not changed.

## Automated validation

The complete `npm test` suite passed, including the new `v0.12.25` reprint-fidelity contract.

## Hardware validation

Not performed in this build. The operator has already accepted the current printing workflow for continued development; v0.12.25 does not modify the printing path.
