# Rush ID Maker v0.12.53 — Clean Output Preview Annotations

## Purpose

Make the composed **4×6 Print Preview** visually match the intended output sheet: photo content plus fine cut-edge outlines only. Editing metadata remains available in the package/editor UI instead of being overlaid on every photo tile.

## Changed

- Removed per-photo `2.00 × 2.00 in` size labels from the composed 4×6 sheet preview.
- Removed per-photo `0° upright` / `↻ layout` orientation labels from the composed 4×6 sheet preview.
- Kept physical size/orientation information in the package/editor controls where it is useful to the operator.
- Preserved the v0.12.52 rule that face/framing guides are available in **Photo Framing & Adjustments** but are not drawn on the 4×6 sheet or production print raster.
- Preserved fine cut-edge outlines on both preview and physical print raster.
- No layout, quantity, sheet-count, DPI, printer, framing, YuNet, MODNet, Reprint, or Photo Vault mathematics were changed.

## Validation

The full automated `npm test` suite must pass through `test:v0.12.53`.

## Windows operator acceptance

1. Process a portrait and enter Step 3.
2. Keep framing guides ON and verify they remain visible in **Photo Framing & Adjustments**.
3. Inspect the composed **4×6 Print Preview**: each photo must contain only photo content and the fine cut edge—no face/framing guides, size label, or upright/layout label.
4. Verify package size/quantity/orientation information remains available in the package/editor controls outside the sheet.
5. Continue to Step 4 and confirm the Actual Print Preview remains clean.
6. Print a test sheet and confirm only the intended photo output and cut-edge outlines are present.
