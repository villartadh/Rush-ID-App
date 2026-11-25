# Rush ID Maker — Current State v0.12.55

## Release gate

v0.12.55 enables Electron renderer sandboxing on top of the live-tested v0.12.54 preload/IPC architecture. v0.12.54 remains the rollback baseline until Windows acceptance of this candidate.

## Security boundary

- `sandbox: true`
- `contextIsolation: true`
- `nodeIntegration: false`
- Preload requires only Electron and exposes narrow contextBridge APIs.
- Layout/template/framing/package computations remain in the trusted main process behind `RendererComputeService` and validated `renderer-compute-sync` IPC.
- Existing CSP, caller validation, popup/navigation blocking, and permission denial remain in force.

## Frozen workflow behavior

Photo → Review → Photo Framing & Adjustments → Step 4 → Print; Photo Vault/history; YuNet; MODNet; guide separation; clean output preview; quantity/sheet handling; and History → Reprint → Step 3 → Step 4 are not intentionally changed.

## Follow-up

After Windows sandbox acceptance, optimize repeated customer/job persistence writes and continue service/OOP migration and pilot-readiness testing.
