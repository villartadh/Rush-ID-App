# Test Report v0.12.47

- Full `npm test`: PASS.
- New regression: `tests/framing-reprint-preview-fixes-v0.12.47.test.js`: PASS.
- Syntax checks for modified renderer/framing/face-analysis modules: PASS.
- Windows operator acceptance: pending.
- Physical Epson L11050 / PrintFab regression: pending.

Automated coverage verifies the corrected eye-roll normalization, Step 3 render-purity contract, no forced minimum zoom, zoom/pan independence, Reprint → Step 3 routing, restored state contract, and Step 4 preview readiness/error instrumentation.
