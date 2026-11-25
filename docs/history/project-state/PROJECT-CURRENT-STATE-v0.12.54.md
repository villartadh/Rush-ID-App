# Rush ID Maker — Project Snapshot v0.12.54

Current release candidate: **v0.12.54 — Preload / IPC Architecture Preparation for Electron Sandbox**.

## Accepted functionality carried forward

- v0.12.52 operator-tested guide separation: editing guides remain in Photo Framing & Adjustments but are absent from 4×6 sheet/print output.
- Step 2/Step 3 independent guide toggles and thin editing guides.
- Stable framing viewport, History → Reprint → Step 3, Photo Vault, YuNet face/eye detection, MODNet background removal.
- 1800×1200 / 300-DPI 4×6 output and the established Windows/PrintFab print path.
- v0.12.53 clean-output annotation removal is carried forward but still awaits operator acceptance.

## v0.12.54 change

The Electron preload no longer directly imports local application/domain/layout/framing modules. Those implementations are owned by `RendererComputeService` in the main process and reached through a trusted renderer compute IPC facade. The public renderer API remains synchronous in this migration release so interactive framing behavior does not need a simultaneous rewrite.

`sandbox` remains `false` by design in v0.12.54. The next security release may enable it only after this IPC/preload boundary passes live Windows testing.

## Validation

Full automated `npm test` is required through v0.12.54. Windows operator acceptance must confirm no preload/IPC regression and no change to framing, package, print, or Reprint behavior.
