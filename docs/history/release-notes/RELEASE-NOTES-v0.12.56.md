# Rush ID Maker v0.12.56 — Persistence Write Coalescing & Service Cleanup

## Purpose

Reduce unnecessary encrypted Photo Vault and customer-history writes without changing the accepted photo → review → framing → preview → print → reprint workflow.

## Baseline

- **Accepted live-Windows rollback baseline:** v0.12.55.
- v0.12.55 passed live Windows acceptance with Electron `sandbox: true`, trusted renderer-compute IPC, face detection, MODNet processing, framing/Auto Frame, guide toggles, 1800×1200 / 300-DPI preview, print submission, Photo Vault, and Reprint.

## Changed

- Added a renderer-side `JobPersistenceCoordinator` with a 650 ms debounce window for customer/job metadata edits.
- Customer name/mobile/reference input now updates in-memory state immediately but coalesces history writes instead of writing once per keystroke.
- Customer metadata commits are **metadata-only** (`includeAssets: false`), so typing no longer re-encrypts unchanged source/processed photos.
- `change` and `blur` flush any pending customer metadata immediately.
- Photo Vault persistence now tracks the current source/processed asset tokens and skips re-encryption when the exact asset is already stored for the current job.
- Reprint hydration restores asset flags and seeds the persistence tokens so printing an unchanged restored job does not rewrite identical encrypted photo assets.
- Added `PERSISTENCE` diagnostics for completed coalesced metadata commits.
- Updated the historical v0.12.55 regression to enforce the v0.12.55+ sandbox contract instead of pinning the package version to exactly 0.12.55.

## Not changed

- Electron sandbox/security posture.
- YuNet/MODNet behavior.
- Step 2/Step 3 guide behavior.
- Framing/Auto Frame mathematics.
- Package quantity/sheet layout.
- Clean 4×6 preview/output behavior.
- 4×6 / 1800×1200 / 300-DPI print mathematics.
- History → Reprint → Step 3 routing.

## Automated validation

Run `npm test`. The full regression suite must pass through `test:v0.12.56`. Also run `node --check src/renderer.js`.

## Windows operator acceptance

1. Launch v0.12.56 and create a new job.
2. Enter a customer name/mobile/reference normally, including several keystrokes in each field.
3. Inspect Diagnostic Monitor: customer typing should produce a small number of `PERSISTENCE` commits, not a Photo Vault write for every keystroke.
4. Confirm the source asset is stored when the job starts and the processed asset is stored when needed.
5. Complete Photo → Review → Step 3 → Step 4 → Print.
6. Verify 1800×1200 / 300-DPI preview and existing print submission.
7. Run History → Reprint → Step 3 → Step 4 → Print and confirm unchanged restored assets do not repeatedly re-encrypt.
8. Treat any lost customer metadata, missing Photo Vault asset, or Reprint failure as a blocker.
