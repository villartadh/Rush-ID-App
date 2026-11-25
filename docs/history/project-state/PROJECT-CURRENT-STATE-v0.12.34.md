# Rush ID Maker v0.12.34 — Current State

## Release focus
Step 2 ↔ Step 3 ID preview synchronization.

## Current workflow
1. Photo
2. Review
3. Package
4. Print

## v0.12.34 change
Step 2 now contains a synchronized Current ID Output Preview. It uses the same template/orientation preview model as Step 3, so the selected template, orientation, dimensions, and photo framing are reflected consistently when moving between Review and Package.

## Verification
- `node --check src/renderer.js` — PASS
- `npm test` — PASS
- New contract: `tests/review-package-preview-sync-v0.12.34.test.js`
- Physical 4×6 verification remains an operator/hardware test on the installed release.

## Installation
See `FRESH-INSTALL-GUIDE.md`.
