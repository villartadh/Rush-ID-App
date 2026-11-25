# Rush ID Maker v0.12.66 — UI Freeze Preparation: Print, Settings & Accessibility

## Purpose

Prepare the modernized operator interface for a controlled UI freeze after v0.12.65 passed live Windows acceptance, without changing production photo, framing, package-layout, Reprint, persistence, or print-raster behavior.

## Implemented

- Step 4 now gives the actual 4×6 raster the full main-workspace width.
- The former competing Print Status card is reduced to a compact **Print readiness** strip under the preview.
- **Print** remains the dominant production action.
- **Print Test Page** moves under a collapsed **Printer tools** disclosure because it is a calibration function rather than the routine workflow.
- Empty and one-sheet Step 4 jobs hide sheet navigation; Previous / Next appears only for multi-sheet output.
- Step 4 right-rail guidance no longer duplicates photo/sheet counts already visible in Package facts.
- Settings separates **Administrator access** from **Privacy & data management**.
- Privacy/retention controls are progressively disclosed instead of being permanently expanded.
- Keyboard `:focus-visible` treatment and minimum control target heights are strengthened.
- A 1280px responsive checkpoint is added for narrower effective workspaces such as Windows display scaling.
- v0.12.65 historical regression test is made forward-compatible so future current documentation/version changes cannot recreate the same historical-test failure.

## Preserved

- Diagnostic Monitor starts collapsed and captures continuously.
- Step 2 Keep Original / Remove Background CTA synchronization.
- Frame & Package compact package builder and mixed-size summary.
- YuNet, MODNet, manual matte repair, Auto Frame and framing constraints.
- Photo Vault, persistence coalescing, History/Reprint and sandboxed trusted IPC.
- 4×6 raster: 1800×1200 @ 300 DPI.
- Windows/PrintFab print path and layout/pagination mathematics.

## Automated validation

- `npm run test:v0.12.65`: PASS on v0.12.66.
- `npm run test:v0.12.66`: PASS.
- Full `npm test`: PASS through v0.12.66.
- `npm run pilot:preflight`: PASS with 0 required failures and 3 expected clean-source advisories for locally installed Electron/YuNet/MODNet.
- Node syntax checks: PASS for renderer, main, preload, and v0.12.66 preflight tool.
