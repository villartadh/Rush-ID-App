# Test Report — v0.12.60

## Automated result

PASS in the build environment (Node v22.16.0):

- `npm run check:runtime`
- `npm run pilot:preflight`
- `npm run test:v0.12.60`
- full `npm test` regression suite through v0.12.60
- syntax checks for `src/main.js`, `src/preload.js`, `src/renderer.js`, `src/services/RendererComputeService.js`, `src/photo/auto-frame.js`, and `tools/pilot-preflight-v0.12.60.js`

Source-tree pilot preflight result: **PASS**, 21 required/source checks passed; 3 advisories are expected in a clean source tree because Electron binaries, YuNet and MODNet are installed locally rather than bundled.

## Contracts covered by the new gate

- Node/Electron release pins and Electron sandbox security configuration.
- Preload compute isolation.
- six 2×2 photos → one 4×6 sheet.
- nine 2×2 photos → two 4×6 sheets.
- 4×6 / 300-DPI production print profile and 1800×1200 renderer raster contract.
- History → Reprint Step 3 review gate.
- Diagnostic Monitor evidence-export documentation.
- local temporary write/read capability.
- exact YuNet/MODNet SHA-256 validation when installed/required.

## Physical/operator limitation

Automated tests do not submit a physical printer job and do not prove driver/media calibration. The target Windows workstation must run `npm run pilot:preflight:full`, then complete and sign `PILOT-ACCEPTANCE-CHECKLIST.md` on the established Epson L11050 / PrintFab setup. v0.12.59 remains rollback until that gate passes.
