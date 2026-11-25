# Test Report — v0.12.54

## Scope

Preload/local-module isolation and trusted renderer-compute IPC preparation for a future Electron sandbox release. No workflow, framing, image-processing, package-layout, or print mathematics are intentionally changed.

## Automated result

- Full `npm test`: **PASS** through `test:v0.12.54`.
- `node --check src/preload.js`: **PASS**.
- `node --check src/main.js`: **PASS**.
- `node --check src/services/RendererComputeService.js`: **PASS**.
- New regression: `tests/sandbox-ipc-prep-v0.12.54.test.js`: **PASS**.

## New contract validated

- Preload contains no direct relative/local application-module `require(...)`.
- Main process owns layout/template/package/framing compute implementations through `RendererComputeService`.
- Renderer compute operations cross `renderer-compute-sync` through the trusted caller wrapper.
- Unsupported compute operations fail closed.
- Existing layout/template/package/framing outputs remain callable.
- `sandbox: false` remains intentional in this preparation release.

## Outstanding live acceptance

Automated tests do not establish Windows/Electron interactive latency or full runtime IPC compatibility. Operator must verify startup, Step 2/Step 3 interaction, clean 4×6 preview, Step 4, printing, and History → Reprint with the Diagnostic Monitor open.
