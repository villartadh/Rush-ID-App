# Rush ID Maker v0.12.63 — Strict UI/UX Audit

## Scope

This release follows the v0.12.62 live operator recording and the targeted Step 2 recording. The audit treats visible state integrity as a production requirement: a selected option and the primary action must never contradict each other.

## Confirmed v0.12.62 defect

When **Keep original background** was selected, Analyze Photo completed successfully and the runtime correctly retained the original background, but the primary CTA was overwritten to **Remove Background**. The processing state was correct; the visible action state was not.

Root cause: multiple renderer paths independently assigned the Step 2 CTA label. `syncBackgroundProcessingChoice()` was mode-aware, while matte/background completion paths used only `processedImage` state.

## v0.12.63 correction

`getStep2PrimaryActionState()` and `syncStep2PrimaryAction()` now own the Step 2 primary CTA state. The required matrix is:

| Selected mode | Review state | Primary action |
| --- | --- | --- |
| Keep original | not analyzed | Analyze Photo |
| Keep original | analyzed | Analyze Again |
| Remove background | no cutout | Remove Background |
| Remove background | cutout exists | Reprocess Cutout |
| processing | any | disabled progress label |

The button also exposes mode/analysis data attributes for diagnostic UI inspection.

## Frame & Package refinement

Step 3 now describes the actual task as **Frame & Package**. Package controls are grouped into a single package-builder panel with a compact live summary, compact item rows, visible preset loading, progressively disclosed preset saving, and an **Advanced layout** disclosure for spacing/rotation controls.

The stale `No package items yet` message is removed. Package summary is derived from `state.items` and the current layout on every render.

## Right rail

The package fact now reports:
- **Not configured** before a package exists;
- the one physical size when only one size exists;
- **Mixed sizes** when the package contains more than one size.

For configured packages the rail also shows a compact per-size quantity breakdown.

## ID Quality

The framing quality card now leads with operator-facing status:
- Ready to print
- Review framing
- Adjustment needed

Face containment, eye-line alignment and resolution are visible immediately. Raw eye line, headroom, face-height ratio, eye roll and related telemetry remain in **Technical details**.

## Non-goals

v0.12.63 does not change YuNet, MODNet, Auto Frame mathematics, face-safe constraints, package packing, pagination, 4×6 raster generation, persistence, Photo Vault, Reprint routing, Electron sandbox/IPC, or print submission.
