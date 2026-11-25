# Test Report — v0.12.69

## Automated result
- `npm run check:runtime`: PASS (structural non-Windows preflight; Electron 44.2.0 pinned).
- Node syntax checks: PASS for main, preload, renderer, v0.12.69 preflight and v0.12.69 regression test.
- `npm run pilot:preflight`: PASS with 0 required failures and 3 expected clean-source advisories (Electron binary, YuNet and MODNet are installed during Fresh Install).
- Full `npm test`: PASS through `test:v0.12.69`.

## Windows acceptance still required
Complete `UI-ACCEPTANCE-CHECKLIST-v0.12.69.md`: Step 3 CHECK confirmation, keyboard-only Settings focus lifecycle, explicit Windows resolution/scaling checkpoints with `UI_VIEWPORT` evidence, normal physical Print, and History → Reprint → physical Print.
