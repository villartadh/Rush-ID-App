# Rush ID Maker v0.12.54 — Preload / IPC Architecture Preparation for Electron Sandbox

## Purpose

Prepare the renderer security boundary for Electron `sandbox: true` without changing the operator workflow, image-processing algorithms, framing behavior, package layout, or print mathematics.

## Changed

- Removed direct local application-module `require(...)` calls from `src/preload.js`.
- Added `RendererComputeService` in the trusted main-process side to own layout, template, package-normalization, face-analysis, framing-rule, guide-geometry, and framing-transform computations.
- Added a single trusted synchronous compute IPC facade so the existing renderer-facing API remains synchronous for this migration step.
- Applied the same renderer URL trust validation used by privileged async IPC to the compute facade.
- Preserved `contextIsolation: true`, `nodeIntegration: false`, CSP hardening, navigation/window blocking, permission denial, Photo Vault, YuNet, MODNet, Reprint, guide separation, clean 4×6 output, and the validated print pipeline.
- `sandbox` intentionally remains `false` in v0.12.54. Enabling it is a separate Windows acceptance step after this bridge migration is verified.

## Why synchronous IPC is temporary

The existing renderer uses framing/layout helper calls synchronously during interactive editing. v0.12.54 preserves that public contract while removing application-module ownership from preload. A later architecture pass can move hot-path pure computations into a bundled browser-safe module or an asynchronous worker/service boundary if profiling shows IPC latency is material.

## Validation

- Full automated `npm test` suite through `test:v0.12.54`.
- Confirm preload contains no relative/local application `require(...)`.
- Confirm trusted compute IPC rejects unsupported operations and preserves template/layout/framing outputs.

## Windows operator acceptance

1. Launch and confirm no preload initialization error.
2. Run Photo → Review → Photo Framing & Adjustments → 4×6 Preview → Print.
3. Exercise Fit, Zoom +/−, Rotate, Pan, Auto Frame, Guides, Undo/Redo.
4. Verify Step 3 remains responsive and its viewport does not resize due to editor transforms.
5. Verify 4×6 preview remains clean and quantities/sheet navigation remain correct.
6. Run History → Reprint → Step 3 → Step 4.
7. Inspect Diagnostic Monitor for any `IPC_COMPUTE`, `PRELOAD`, or `SECURITY` error.
