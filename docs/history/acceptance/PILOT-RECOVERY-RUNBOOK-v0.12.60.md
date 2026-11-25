# Rush ID Maker — Pilot Recovery / Rollback Runbook (v0.12.60)

This runbook keeps recovery conservative. Do not modify or delete the previous accepted release while validating a new candidate.

## Immediate recovery sequence

1. Stop Rush ID Maker.
2. Save/export the Diagnostic Monitor log if the UI is still responsive.
3. Record the failing job ID, workflow step, action immediately before failure, printer/dialog state and whether the issue is reproducible.
4. Do **not** overwrite the failing release folder or copy its `node_modules` into another release.
5. Launch the last accepted release in its own clean folder. For v0.12.60 validation, the rollback baseline is v0.12.59.
6. Re-run the same photo/job from the start or use History → Reprint when the historical record is available.
7. If the accepted release also fails, treat the problem as environment/data/printer related until isolated.

## Evidence to collect before changing anything

- Diagnostic Monitor export.
- Screenshot/video of the visible failure.
- App version, Electron version and `sandboxed` startup line.
- Job ID and package/photo quantity.
- Step 4 width/height/DPI telemetry for print problems.
- Windows printer/PrintFab selections for physical-output problems.
- Exact command/output from `npm run pilot:preflight:full` when installation/runtime readiness is suspected.

## Data safety

- Rush ID Maker history and Photo Vault data live outside the source-release folder in the application's user data area; replacing a source folder is not a backup strategy.
- Do not manually edit encrypted Photo Vault files.
- Do not copy a partially installed `.face-engine` or `node_modules` between releases.
- Before destructive privacy/admin testing, use test jobs that can be intentionally deleted.

## Rollback installation

Use the exact prior accepted release folder. For the v0.12.60 gate:

```powershell
cd E:\APP\rush-id-maker-v0.12.59-auto-frame-joint-optimization
powershell -ExecutionPolicy Bypass -File .\tools\install-face-engine.ps1
npm install
npm run check:runtime
npm run electron:install
npm test
npm start
```

A rollback is successful only after the normal Photo → Review → Step 3 → Step 4 path and, when relevant, History → Reprint complete on the accepted release.
