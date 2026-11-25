# Rush ID Maker v0.12.51 — Guide Toggle Consistency & Visual Refinement

## Purpose

This release fixes guide-visibility inconsistencies reported during live operator testing of v0.12.50. It is intentionally limited to on-screen guide state, guide controls, diagnostics, and guide styling.

## Fixed

- Step 2 AI Guides now use an independent `reviewGuides` state that defaults OFF, matching the unchecked Step 2 checkbox.
- Face analysis can populate face/eye geometry without forcing Step 2 guides visible.
- Step 3 visual framing guides use their own state and are no longer overwritten from DOM checkbox state inside `renderFramingWorkspace()`.
- Step 3 now has an always-visible `Guides` toggle beside Auto Frame / Fit / Zoom / Rotate / Undo / Redo; it stays synchronized with the advanced `Show visual framing guides` checkbox.
- On-screen guide strokes, landmarks, framing boundaries, and legend swatches are thinner while labels and color coding remain readable.
- Diagnostic Monitor now records Step 2/Step 3 guide-visibility changes and face-analysis guide-geometry updates.

## Preserved

- v0.12.50 CSP local data/blob correction.
- Encrypted Photo Vault persistence.
- YuNet face/eye detection and eye-roll normalization.
- MODNet neural background removal with fallback behavior.
- Stable Step 3 framing viewport.
- History → Reprint → Step 3 review guard.
- Populated 1800 × 1200 / 300-DPI Step 4 preview.
- Existing 4 × 6 print mathematics and Windows print-dialog workflow.

## Validation

The full automated `npm test` suite passes, including all v0.12.43–v0.12.50 regression contracts plus `tests/guide-toggle-visual-refinement-v0.12.51.test.js`. Live Windows UI acceptance is still required for the guide toggles and visual line weight.

## Operator acceptance checklist

1. In Step 2, leave AI Guides unchecked, run face analysis / Process Photo, and confirm no guides appear.
2. Check AI Guides and confirm guides appear; uncheck and confirm they disappear again.
3. Continue to Step 3 and toggle `Guides` OFF/ON from the visible framing toolbar.
4. Confirm the advanced guide checkbox mirrors the toolbar state and can also toggle the guides.
5. Repeat after Auto Frame, zoom, pan, rotate, Undo/Redo, and History → Reprint.
6. Confirm all guide lines are thinner but still readable.
