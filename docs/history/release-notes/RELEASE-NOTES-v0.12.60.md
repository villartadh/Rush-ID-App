# Rush ID Maker v0.12.60 — Pilot Acceptance & Operational Hardening

## Purpose

Convert the now-stable working foundation into a repeatable, evidence-based pilot acceptance gate without destabilizing the accepted production workflow.

## Baseline

- **Accepted live-Windows rollback baseline:** v0.12.59.
- v0.12.59 confirmed Electron 44.2.0, sandboxed trusted IPC, YuNet, MODNet, Step 3 guide/framing controls, the joint Auto Frame optimizer at eye line 0.400 / PASS on the square regression source, 1800×1200 @ 300 DPI Step 4, print submission and History → Reprint → Step 3 → Step 4 → Print.

## Added

- `tools/pilot-preflight-v0.12.60.js` — non-destructive release/workstation readiness checks.
- `npm run pilot:preflight` — source/runtime contract preflight; clean-source Electron/model absence is advisory.
- `npm run pilot:preflight:full` — target-workstation gate; Electron and checksum-verified YuNet/MODNet installation are required.
- `PILOT-ACCEPTANCE-CHECKLIST.md` — canonical clean-install, workflow, physical-print, Reprint, privacy/admin and diagnostic-evidence acceptance procedure.
- `PILOT-RECOVERY-RUNBOOK.md` — failure evidence, data-safety and rollback procedure.
- `tests/pilot-readiness-v0.12.60.test.js` and `npm run test:v0.12.60`.

## Preflight contracts

The preflight verifies:

- application/version/runtime pins;
- Node >=22.12.0 and Electron 44.2.0 dependency/install state;
- `contextIsolation:true`, `nodeIntegration:false`, `sandbox:true`;
- preload compute isolation;
- six 2×2 photos → one 4×6 sheet;
- nine 2×2 photos → two 4×6 sheets;
- 4×6 / 300-DPI print profile and 1800×1200 renderer raster contract;
- History → Reprint Step 3 review gate;
- Diagnostic Monitor evidence-export documentation;
- local temporary write/read capability;
- exact YuNet/MODNet model SHA-256 when installed/required.

## Not changed

No intentional production behavior change was made to Electron/security, YuNet, MODNet, Auto Frame, guide presentation, persistence, Photo Vault/history, package layout/pagination, Reprint routing, 4×6 sheet composition or Windows/PrintFab printing.

## Acceptance

v0.12.60 should be called pilot-ready only after the target Windows/printer environment passes the full preflight, automated suite and signed pilot checklist. Until then, v0.12.59 remains the rollback baseline.
