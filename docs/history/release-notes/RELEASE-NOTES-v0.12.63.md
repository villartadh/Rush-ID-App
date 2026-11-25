# Rush ID Maker v0.12.63 — Step 2 State Integrity & Package UX

## Baseline
- Accepted pilot rollback baseline: **v0.12.60**.
- Accepted UI foundation: **v0.12.62** after live Windows screen-recording, normal print and Reprint validation.
- v0.12.63 is the next UI candidate.

## Fixed — Step 2 selected mode vs primary action
- Added one centralized Step 2 primary-action state resolver.
- **Keep original background** now shows:
  - `Analyze Photo` before analysis;
  - `Analyze Again` after analysis.
- **Remove background** now shows:
  - `Remove Background` before cutout processing;
  - `Reprocess Cutout` after a cutout exists.
- Processing/busy labels are centrally derived and disabled while work is running.
- Background/matte completion paths no longer overwrite the CTA independently.
- New-photo initialization resets Step 2 analysis state; historical hydration restores analysis-complete state when face/eye analysis exists.

## Improved — Frame & Package operator workflow
- Step 3 is named **Frame & Package** to match the actual operator task.
- Package controls are grouped into one compact package-builder panel.
- Live package summary derives from current package/layout on every render; stale `No package items yet` behavior is removed.
- Package rows are compact size/quantity rows with direct Remove.
- Saved package loading remains visible; saving the current package is progressively disclosed.
- Spacing and rotation are moved under **Advanced layout**.
- Right rail reports `Not configured`, a single size, or `Mixed sizes`, with a compact quantity breakdown for configured packages.
- Empty package facts show em dashes instead of misleading `0` values.

## Improved — ID Quality readability
- Final framing quality now leads with operator-facing status: `Ready to print`, `Review framing`, or `Adjustment needed`.
- Face containment, eye-line alignment, and resolution are immediately visible.
- Raw technical telemetry remains available under **Technical details**.

## Not changed
No intentional changes to Electron/security, YuNet, MODNet, Auto Frame mathematics, framing transforms, face-safe constraints, package packing/pagination, Photo Vault, persistence, History/Reprint routing, 4×6 composition, 1800×1200/300-DPI raster generation, or Windows/PrintFab print submission.

## Automated validation
- `npm run test:v0.12.63` — PASS.
- full `npm test` — PASS through v0.12.63.
- `npm run pilot:preflight` — PASS with 0 required failures; expected clean-source advisories only.
- Node syntax/runtime preflight — PASS.

## Windows acceptance
Complete `UI-ACCEPTANCE-CHECKLIST-v0.12.63.md`, with special attention to Keep Original → Analyze → **Analyze Again**, mixed package summary, compact package controls, normal Print, and History → Reprint → Print.
