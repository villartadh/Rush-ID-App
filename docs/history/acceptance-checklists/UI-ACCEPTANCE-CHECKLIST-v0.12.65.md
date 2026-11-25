# Rush ID Maker v0.12.65 — Windows UI Acceptance Checklist

This hotfix preserves the v0.12.64 UI behavior while correcting the historical regression-test contract.

## Required checks

- [ ] Application reports v0.12.65 and Electron 44.2.0.
- [ ] Diagnostic Monitor starts collapsed and its button says `Expand`.
- [ ] Expanding the monitor reveals startup events captured while it was collapsed.
- [ ] Step 2 Keep Original: Analyze Photo → Analyze Again, original preview remains active.
- [ ] Step 2 Remove Background: Remove Background → Reprocess Cutout after processing.
- [ ] Step 2 right-rail guidance remains Review-specific.
- [ ] Empty 4×6 preview shows no `Sheet 0` / `0 / 0`; navigation is hidden.
- [ ] Frame & Package mixed-size summary remains correct.
- [ ] `npm run test:v0.12.60` passes (historical documentation regression contract).
- [ ] `npm test` passes completely through v0.12.65.
- [ ] Normal Print remains 4×6 / 1800×1200 / 300 DPI.
- [ ] History → Reprint → Step 3 → Step 4 remains functional.

## Regression-fix evidence

The v0.12.60 historical test must validate the immutable `RELEASE-NOTES-v0.12.60.md` artifact rather than requiring the mutable current `TESTING.md` to retain an old release heading.
