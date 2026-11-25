# Test Report — Rush ID Maker v0.12.63

## Automated
- `npm run test:v0.12.63`: PASS.
- full `npm test`: PASS through v0.12.63.
- renderer/main/preload/preflight syntax checks: PASS.
- `npm run pilot:preflight`: PASS, 0 required failures, 3 expected clean-source advisories (Electron/YuNet/MODNet not bundled).
- `npm run check:runtime`: PASS structurally on the build host; Windows remains the production acceptance environment.

## New regression coverage
- Keep Original + analyzed => Analyze Again.
- Remove mode + no cutout => Remove Background.
- Remove mode + cutout => Reprocess Cutout.
- Busy/processing labels are disabled and mode-aware.
- Direct rogue `autoProcess.textContent` assignments are forbidden by the v0.12.63 contract.
- Frame & Package naming, compact package builder, mixed-size summary, non-stale empty state, and quality technical-details disclosure are locked.

## Windows gate
Complete `UI-ACCEPTANCE-CHECKLIST-v0.12.63.md`, normal physical print, and History → Reprint → print.
