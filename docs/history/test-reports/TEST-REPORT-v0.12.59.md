# Test Report — v0.12.59

## Automated result

- `node --check src/photo/auto-frame.js`: PASS.
- `node --check src/renderer.js`: PASS.
- `node --check src/preload.js`: PASS.
- `node --check src/services/RendererComputeService.js`: PASS.
- `npm run test:v0.12.59`: PASS.
- `npm test`: PASS through `test:v0.12.59`.

## Auto Frame regression fixtures

Known square source (1263×1245, live YuNet geometry): selected zoom ~1.197, output eye line 0.400, face-height ratio ~0.503, face contained, 600×600 minimum exceeded, result PASS.

Known portrait source (1147×1371): selected zoom ~1.0, output eye line 0.400, result PASS.

A structural benchmark of the pure optimizer averaged only a few milliseconds per invocation in the development container; the application still requires Windows operator acceptance because the production compute path crosses synchronous trusted IPC.

## Boundary

The automated environment does not replace Windows Electron UI behavior, native dialogs, PrintFab/Windows print dialog, or physical Epson output. v0.12.58 remains rollback until live acceptance of v0.12.59.
