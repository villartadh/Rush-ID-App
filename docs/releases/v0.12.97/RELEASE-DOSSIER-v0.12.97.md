# Rush ID Maker v0.12.97 - Gap-Aware Smart Orientation Hardening

## Release identity and status

**Release:** v0.12.97  
**Status:** ENGINEERING CANDIDATE / PENDING WINDOWS + EPSON ACCEPTANCE  
**Accepted baseline:** v0.12.96  
**Rollback baseline:** v0.12.94  
**Frozen UI/physical-print reference:** v0.12.69

## Executive summary

v0.12.97 continues Package/Layout reliability hardening from the accepted v0.12.96 baseline. A deterministic defect was confirmed in same-size Smart/Auto packages: preferred-orientation capacity ignored the configured inter-photo gap, while actual placement enforced that gap. This mismatch could choose the wrong orientation and consume an unnecessary 4x6 sheet. The release changes only `src/layout/layout-engine.js` so orientation capacity includes gap.

## Scope and protected contracts

- Exact accepted production baseline: v0.12.96, 63 production files.
- Authorized production change: `src/layout/layout-engine.js` only.
- Expected protection result: 62 unchanged + 1 authorized change.
- Preserve 4x6 paper dimensions, 1800x1200 raster, 300 DPI, shared preview/print layout path, Windows print handoff, photo processing, diagnostics and visible UI structure.
- No repeat 100%/125%/150% scaling unless an unexpected visible UI change is observed.

## Problem statement and root cause

For same-size packages, `preferredOrientation()` estimated blank-sheet capacity using `floor(available / itemSize)`. Actual placement, however, reserves the configured gap between adjacent photos. With manual spacing this made the orientation heuristic disagree with the real packing constraint. A deterministic fixture using 1.25x1.50 inch photos, quantity 7, margin 0.10 inch and gap 0.05 inch used two sheets under accepted v0.12.96 behavior even though seven copies fit on one sheet in the unrotated orientation.

## Methods / implementation

- Added the configured `gap` parameter to `preferredOrientation()`.
- Added a gap-aware one-dimensional capacity calculation: `floor((available + gap) / (size + gap))` with existing EPS tolerance.
- Use that capacity for normal and rotated same-size orientation estimates.
- Preserve the accepted v0.12.94 numeric score-vector comparator and all MaxRects-style placement logic.
- Added a deterministic v0.12.97 regression with bounds, overlap, quantity, deterministic replay and source-contract assertions.
- Synchronized live LDC baseline metadata to accepted v0.12.96 / rollback v0.12.94.

## Installation, update, and rollback

Extract v0.12.97 into a new folder and run `START-RUSH-ID-MAKER.bat`. Keep accepted v0.12.96 untouched. If any required Windows or Epson gate fails, preserve the candidate evidence and return to v0.12.96.

## Operator manual

Run the LDC One-Click Automatic Test, review captured visuals/privacy status, and create the Support Archive. Then perform the targeted Epson acceptance package: one 1.25x1.50 inch item with quantity 7, Auto photo orientation, Smart rotation, Manual spacing, margin 0.10 inch and gap 0.05 inch. Expected result: exactly one 4x6 sheet with seven photos, no clipping/overlap, Actual Size/100%, and representative physical dimensions approximately 1.25x1.50 inches.

## Testing strategy and actual results

Engineering results: focused v0.12.97 regression PASS; preflight PASS with zero required failures; complete historical regression PASS through v0.12.97. Targeted LDC `LDC-20260930042238-BF1154` and full LDC `LDC-20260930042240-E64347` completed with engineering phases PASS and remain PENDING HUMAN for Windows One-Click/UI/PDF, visual/privacy review and targeted Epson output.

## Automatic Test Gate and Print-to-PDF evidence

The current One-Click plan retains the 28-step Electron journey and exact 6x4 Print-to-PDF proof. The protected software print contract remains 1800x1200 at 300 DPI and 432x288 point MediaBox. Print-to-PDF PASS is necessary but does not substitute for the required physical Epson layout test.

## Acceptance and remaining operator checks

Required before promotion:

1. Exact-package Windows One-Click UI_AUTOMATION=PASS and PDF_PRINT=PASS.
2. Visual/privacy review and support-archive integrity PASS.
3. Targeted physical Epson print: 1.25x1.50 inch x7, Auto orientation, Smart rotation, margin 0.10 inch, gap 0.05 inch, exactly one 4x6 sheet, no clipping/overlap, correct physical dimensions.

OS scaling repeat is not required because this release changes layout logic rather than CSS/window scaling behavior.

## Privacy, diagnostics, and evidence handling

Operator-facing LDC status remains plain language. Full sanitized technical evidence stays in gated reports/support archives. Visual evidence requires operator review before support export.

## Known issues and limitations

v0.12.97 is not accepted until both Windows One-Click/UI/PDF and the targeted Epson output gate pass. The packer remains heuristic rather than a globally optimal bin-packing solver; further Package/Layout work should be opened only when a deterministic regression proves a concrete reliability defect.

## Recovery and support

Accepted v0.12.96 remains untouched and is the immediate recovery source. v0.12.94 remains the prior Layout Engine / physical Epson rollback reference.

## Traceability

- Accepted source: v0.12.96.
- Authorized production file: `src/layout/layout-engine.js`.
- Regression: `tests/layout-gap-aware-orientation-v0.12.97.test.js`.
- Reproduction: 1.25x1.50 inch x7, margin 0.10 inch, gap 0.05 inch, Smart/Auto.
- Expected candidate output: one sheet; accepted v0.12.96 behavior: two sheets.

## IMRAD technical report

### Introduction

Rush ID Maker must choose photo orientation using the same physical spacing constraints that the actual sheet packer enforces. A mismatch can waste paper even when all individual placements are geometrically valid.

### Methods

The accepted layout engine and v0.12.92/v0.12.94 regression foundation were reviewed. Deterministic searches compared accepted orientation preference against a gap-aware capacity calculation. A realistic 1.25x1.50 inch package exposed a reproducible extra-sheet defect. The implementation was restricted to the preferred-orientation capacity calculation.

### Results

The targeted regression fits all seven requested photos on one 4x6 sheet with zero impossible items, no overlap, valid usable-area bounds and deterministic replay. The accepted numeric cross-sheet comparator remains present. Targeted LDC `LDC-20260930042238-BF1154` and full LDC `LDC-20260930042240-E64347` completed successfully on the engineering host; native Windows UI/PDF and Epson acceptance remain pending.

### Discussion

The fix aligns the orientation heuristic with the actual spacing rule without rewriting the packer. Because placement coordinates/orientation can change, a real Epson print is required before promotion even if automated PDF geometry passes.

## Conclusions and recommendations

Promote only after exact Windows One-Click/UI/PDF/support evidence and the targeted Epson one-sheet output both pass. Keep v0.12.96 intact until promotion. After acceptance, continue Package/Layout reliability only if another concrete failing regression is found; otherwise proceed to History/Reprint hardening.

## Checksums and evidence references

Engineering sessions: targeted `LDC-20260930042238-BF1154`; full `LDC-20260930042240-E64347`. Final Source/Handoff SHA-256 values are generated after exact-byte packaging.
