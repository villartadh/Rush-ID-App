# Rush ID Maker — Project Snapshot v0.12.52

Current release candidate: **v0.12.52 — Clean 4×6 Preview Guide Separation**.

## Accepted functionality carried forward

- Step 2/Step 3 independent guide toggles and thin editing guides.
- Stable Photo Framing & Adjustments viewport and controls.
- History → Reprint → Step 3 review.
- Local Photo Vault, YuNet face/eye detection, MODNet background removal.
- Populated 1800×1200 / 300-DPI Step 4 preview and existing Windows print-dialog workflow.

## v0.12.52 change

Face/framing guides are now presentation aids for Photo Framing & Adjustments only. The Step 3 composed 4×6 sheet preview and Step 4/production raster explicitly render photo tiles with guides disabled. Fine cut-edge outlines remain.

## Validation

Full automated `npm test` passes through v0.12.52. Windows visual and physical-print acceptance remain required before promotion over v0.12.51.
