# Rush ID Maker v0.12.55 — Electron Sandbox Enablement

## Purpose

Enable Electron renderer sandboxing now that v0.12.54 moved local application/domain/layout/framing implementations out of preload and behind trusted main-process IPC. Preserve the accepted operator workflow and print behavior unchanged.

## Changed

- Enabled `sandbox: true` in the main BrowserWindow.
- Preserved `contextIsolation: true` and `nodeIntegration: false`.
- Preserved the v0.12.54 `RendererComputeService` / trusted `renderer-compute-sync` boundary.
- Added preload diagnostics that explicitly report sandbox enablement and Electron `process.sandboxed` runtime status.
- Added v0.12.55 regression coverage for sandbox configuration, preload isolation, compute IPC trust, popup blocking, and navigation blocking.

## Not changed

- Photo Vault, job history, YuNet, MODNet, background refinement, framing mathematics, guide behavior, clean 4×6 output, quantity/sheet layout, 1800×1200 / 300-DPI raster generation, History → Reprint routing, and the established Windows/PrintFab print path.
- The synchronous compute IPC facade remains temporary so sandbox enablement is isolated from a hot-path async refactor.

## Baseline

- **Accepted rollback baseline:** v0.12.54.
- v0.12.54 passed live Windows testing for preload/IPC isolation, face detection, MODNet, framing controls, package preview, physical print submission, Photo Vault, and Reprint.

## Automated validation

Run `npm test`. The full suite must pass through `test:v0.12.55`. Also run syntax checks on `src/main.js`, `src/preload.js`, and `src/services/RendererComputeService.js`.

## Windows operator acceptance

1. Launch the app and confirm the Diagnostic Monitor reports the sandbox-enabled preload bridge without PRELOAD/SECURITY/IPC_COMPUTE errors.
2. Run Photo → Review → Photo Framing & Adjustments → Step 4 → Print.
3. In Step 3 exercise Fit, Zoom +/−, Rotate, Pan, Auto Frame, Guides, Undo and Redo.
4. Verify clean 4×6 output and correct quantity/sheet navigation.
5. Verify Photo Vault/history persistence.
6. Run History → Reprint → Step 3 → Step 4.
7. Submit one physical 4×6 print through the existing Windows/PrintFab path.
8. Export the Diagnostic Monitor if any legitimate action logs PRELOAD, SECURITY, or IPC_COMPUTE errors.
