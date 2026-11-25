# Rush ID Maker v0.12.70 — Local Development Control (LDC) Foundation

## Purpose
Begin the post-UI-freeze engineering phase from the accepted v0.12.69 baseline by adding a separate local development/test control surface. This release intentionally does **not** change production Rush ID Maker `src/` behavior.

## Added
- `tools/ldc/`: a separate sandboxed Electron Local Development Control.
- G0–G7 development-gate dashboard.
- SHA-256 manifest of the accepted v0.12.69 production `src/` tree.
- Blocking protected-source verification before automated test execution.
- Targeted and full Automatic Test Gate routes with phase-specific reporting.
- Per-run evidence sessions with session ID, command logs, interaction metadata and source status.
- Privacy policy that redacts printable keys and typed values and does not auto-capture screenshots/video/customer images.
- Run-owned cleanup verification.
- Local support archive generation with text privacy scan, file inventory and SHA-256 checksum.
- v0.12.70 targeted regression tests and Windows UAT checklist.
- Versioned App Brief, traceability matrix, IMRAD technical report and user manual.

## Deliberate historical-test maintenance
The v0.12.69 release regression previously asserted package version exactly `0.12.69`. v0.12.70 changes that historical assertion to `0.12.69-or-newer` while retaining all substantive v0.12.69 quality/accessibility/print/Reprint contracts. This is a deliberate test-maintenance change, not a production behavior change.

## Protected production contracts
The complete v0.12.69 `src/` tree is hash-protected. No intentional production changes are permitted in this release, including Electron production sandbox/IPC, YuNet, MODNet, Auto Frame, PASS/CHECK/ADJUST, CHECK Return/Escape/Override, framing transforms, Photo Vault, persistence, package layout/pagination, 4×6 1800×1200 @ 300-DPI raster, print submission, History/Reprint, Settings accessibility or viewport/DPR telemetry.

## Acceptance state
This package is a **candidate** until Windows LDC UAT passes. Automated success is reported separately from Windows/native operator acceptance. A physical print is not newly required for this tooling-only release because production `src/` is unchanged; any print regression observed during normal use blocks promotion.
