# Project Current State — v0.12.59

- Current candidate: v0.12.59 — Auto Frame Joint Eye-Line / Head-Scale Optimization.
- Accepted rollback baseline: v0.12.58 live Windows-tested on Electron 44.2.0.
- Renderer remains sandboxed with context isolation and Node integration disabled.
- Trusted renderer-compute IPC now also owns `planAutoFrameTransform()`.
- Known square-source Auto Frame case is automatically resolved to eye line 0.400 / PASS in regression rather than ~0.334 / CHECK.
- Known portrait source remains PASS without unnecessary zoom.
- YuNet, MODNet, persistence coalescing, Photo Vault/history, Reprint, layout and 4×6/300-DPI printing are otherwise unchanged.
- Full automated suite passes through v0.12.59; Windows visual/print acceptance is pending.
