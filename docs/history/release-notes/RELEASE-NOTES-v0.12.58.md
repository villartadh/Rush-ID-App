# Rush ID Maker v0.12.58 — Electron 44 Compatibility

## Purpose

Move the accepted Rush ID Maker runtime off the older Electron 38 line and onto a supported Electron 44 baseline as a separately tested dependency-maintenance release, without changing the operator workflow or print mathematics.

## Baseline

- **Accepted live-Windows rollback baseline:** v0.12.57.
- v0.12.57 confirmed sandboxed startup, persistence coalescing, YuNet, MODNet, Step 3 controls/guides, 1800×1200 @ 300 DPI Step 4, print submission, and History → Reprint → Step 3 → Step 4 → Print.

## Changed

- Pinned Electron exactly to **44.2.0** for this compatibility gate.
- Added package engine requirement `node >=22.12.0`.
- Migrated lockfile dependency shape to Electron 44 tooling:
  - `@electron/get` v5;
  - `@electron-internal/extract-zip`;
  - Node 24 type dependency used by the Electron package.
- Added `npm run electron:install` for explicit Electron binary download.
- Added `tools/check-runtime-compatibility-v0.12.58.js` and `npm run check:runtime`.
- Added `tests/electron44-compatibility-v0.12.58.test.js` and `npm run test:v0.12.58`.
- Updated the runtime label to identify the Electron 44 compatibility candidate.

## Compatibility contract

The v0.12.58 regression verifies:

- exact Electron 44.2.0 package + lock synchronization;
- Node >=22.12.0 tooling requirement;
- Electron 44 npm dependency contract;
- `sandbox:true`, `contextIsolation:true`, `nodeIntegration:false` remain enforced;
- popup and permission hardening remain present;
- renderer does not import Electron directly;
- sandboxed preload does not regain local application-module imports;
- fresh-install documentation includes runtime preflight + explicit Electron binary installation.

## Not changed

- YuNet / face selection.
- MODNet / fallback / manual matte repair.
- Step 2/Step 3 guide behavior.
- Framing/Auto Frame mathematics.
- Package layout or pagination rules.
- Customer/job persistence semantics.
- History → Reprint routing.
- 4×6 sheet composition or cut guides.
- 1800×1200 / 300-DPI print math.
- Windows / PrintFab print path.

## Windows acceptance

1. Fresh install using Node >=22.12.0.
2. Run `npm run check:runtime` and `npm run electron:install`.
3. Launch and confirm Diagnostic Monitor reports Electron 44.2.0 and sandboxed startup.
4. Run Photo → Review → Step 3 → Step 4 → Print.
5. Exercise picker, Fit/Zoom/Pan/Rotate/Auto Frame/Guides/Undo/Redo.
6. Run History → Reprint → Step 3 → Step 4 → Print.
7. Treat any legitimate PRELOAD / SECURITY / IPC_COMPUTE error, renderer crash, dialog regression, or print regression as a blocker.
