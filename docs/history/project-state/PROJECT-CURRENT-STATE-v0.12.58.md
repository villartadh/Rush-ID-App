# Project Current State — v0.12.58

- Current candidate: v0.12.58 — Electron 44 Compatibility.
- Accepted rollback baseline: v0.12.57 live Windows smoke-tested.
- Electron target: exact-pinned 44.2.0.
- Node tooling requirement: >=22.12.0.
- Renderer remains sandboxed with context isolation and Node integration disabled.
- Preload/local compute isolation and trusted IPC remain in force.
- Workflow, framing, background processing, persistence, Photo Vault/history, Reprint and 4×6/300-DPI printing are intentionally unchanged.
- Runtime workflow harness from v0.12.57 remains active.
- Full automated suite must pass through v0.12.58; Windows Electron 44 acceptance is pending.
