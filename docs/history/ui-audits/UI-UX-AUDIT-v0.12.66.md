# UI/UX Audit — v0.12.66

## Scope

UI-freeze preparation only. Production photo processing, framing mathematics, package layout/pagination, Reprint routing, persistence, and print raster generation remain frozen.

## Changes implemented

- Step 4 gives the actual 4×6 raster the full workspace width instead of splitting the main area with a competing status card.
- Print readiness is a compact status strip below the preview.
- `Print` remains the dominant terminal action.
- `Print Test Page` is moved under collapsed **Printer tools** because it is a calibration action, not the normal operator path.
- Single-sheet and empty Step 4 previews hide sheet navigation. Navigation appears only for multi-sheet jobs.
- Step 4 right-rail guidance no longer repeats photo/sheet counts already present in the package facts.
- Settings separates **Administrator access** from **Privacy & data management** so protected authorization is not visually mixed with routine retention policy.
- Strong `:focus-visible` treatment and minimum control target height are enforced.
- A 1280px responsive checkpoint is added for Windows display scaling / narrower effective workspaces.

## Deliberately unchanged

YuNet, MODNet, manual matte repair, Step 2 CTA synchronization, Auto Frame, framing transform constraints, Package 1 behavior, layout engine, 4×6 1800×1200 @ 300 DPI raster, PrintFab/Windows dialog path, Photo Vault, History/Reprint, sandbox/IPC security.

## Windows acceptance focus

1. Diagnostic Monitor starts collapsed and retains startup logs.
2. Step 2 Keep Original / Remove Background CTA matrix remains correct.
3. Step 4 preview is visibly larger and `Print` is the clearest action.
4. Printer tools are collapsed until explicitly opened.
5. One-sheet jobs do not show unnecessary sheet arrows; multi-sheet jobs do.
6. Settings shows Administrator access separately from Privacy & data management.
7. Keyboard Tab focus is clearly visible on major controls and settings.
8. Check the app at Windows 100%, 125%, and 150% display scaling when practical.
