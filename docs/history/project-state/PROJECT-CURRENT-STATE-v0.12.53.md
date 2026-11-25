# Rush ID Maker — Project Snapshot v0.12.53

Current release candidate: **v0.12.53 — Clean Output Preview Annotations**.

## Accepted functionality carried forward

- v0.12.52 guide separation: editing guides remain in Photo Framing & Adjustments but are absent from 4×6 sheet/print output.
- Step 2/Step 3 independent guide toggles and thin editing guides.
- Stable framing viewport, History → Reprint → Step 3, Photo Vault, YuNet face/eye detection, MODNet background removal.
- 1800×1200 / 300-DPI 4×6 output and the existing Windows/PrintFab print path.

## v0.12.53 change

The composed 4×6 sheet no longer overlays physical-size or orientation text on each photo tile. Package/editor metadata stays outside the output sheet. Fine cut-edge outlines remain.

## Validation

Full automated `npm test` is required through v0.12.53. Windows visual/physical-print acceptance remains required before promotion over v0.12.52.
