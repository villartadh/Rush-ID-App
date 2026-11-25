# Rush ID Maker v0.12.52 — Clean 4×6 Preview Guide Separation

## Purpose

Keep face/framing guides as editing aids inside **Photo Framing & Adjustments**, but do not display or print them in the composed **4×6 Print Preview**.

## Fixed

- Step 3 `4×6 Print Preview` photo tiles render without face box, eye line, target eye line, center line, headroom line, or guide labels.
- `Photo Framing & Adjustments` remains guide-aware and continues to respect the Step 3 Guides toggle.
- Step 4 `Actual Print Preview` and the production print raster remain guide-free.
- Cut-edge outlines remain visible because they are output/cutting marks rather than framing guides.
- Rendering now passes guide visibility explicitly, avoiding temporary mutation of the global Step 3 guide state during print-raster generation.

## Preserved

- v0.12.51 independent Step 2 and Step 3 guide toggles.
- Thin, readable editing-guide styling.
- Stable Step 3 viewport and transform behavior.
- History → Reprint → Step 3 review flow.
- Photo Vault, YuNet face/eye detection, MODNet background removal, 1800×1200 / 300-DPI Step 4 preview, and existing 4×6 print mathematics.

## Validation

The full automated `npm test` suite passes through `test:v0.12.52`. Windows operator acceptance should confirm that enabling Guides affects Photo Framing & Adjustments only and does not add guides to the 4×6 sheet preview or the printed raster.

## Operator acceptance checklist

1. Load/process a portrait and continue to Step 3.
2. Turn `Guides` ON in Photo Framing & Adjustments and confirm the editing guides are visible there.
3. Inspect the `4×6 Print Preview` below: the photo tiles must be clean, with only cut-edge outlines and UI labels around the tiles.
4. Toggle Guides OFF/ON again and verify the 4×6 sheet preview remains clean.
5. Continue to Step 4 and verify the Actual Print Preview is clean.
6. Print one test sheet and confirm no face/framing guide lines or guide labels are printed.
