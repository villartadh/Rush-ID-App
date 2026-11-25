# v0.12.67 — Final UI Freeze Acceptance Checklist

## A. Startup / release identity
- [ ] App shows `v0.12.67 — UI Freeze Validation`.
- [ ] Diagnostic Monitor starts collapsed and event count increases while collapsed.

## B. Settings / keyboard
- [ ] Open Settings using keyboard only.
- [ ] Focus moves into Settings and is visibly outlined.
- [ ] Administrator access is visually separate from collapsed Privacy & data management.
- [ ] Tab and Shift+Tab remain inside Settings while it is open.
- [ ] Enter/Space operates the Privacy disclosure and buttons.
- [ ] Escape closes Settings.
- [ ] Focus returns to the Settings button.

## C. Resolution / scaling
Test at minimum:
- [ ] 1920×1080, Windows 100%.
- [ ] 1366×768, Windows 100%.
- [ ] 1920×1080 with Windows 125% scaling.
- [ ] 1920×1080 with Windows 150% scaling.
Confirm no clipped primary actions, unusable right rail, overlapping controls, or hidden Print action.

## D. Workflow / print freeze
- [ ] Keep Original → Analyze → Analyze Again remains correct.
- [ ] Remove Background → Reprocess Cutout remains correct.
- [ ] Auto Frame reaches PASS when geometry allows.
- [ ] Mixed 2×2 + 1×1 package summary is correct.
- [ ] Step 4 output preview dominates the workspace.
- [ ] One-sheet navigation stays hidden.
- [ ] Normal 4×6 physical Print submits successfully.
- [ ] History → Reprint routes to Step 3.
- [ ] Reprint Step 4 renders 1800×1200 @ 300 DPI.
- [ ] Reprint physical Print submits successfully.

## E. Diagnostics
- [ ] No legitimate ERROR/WARN/IPC_COMPUTE/SECURITY failures.
- [ ] Export/save the final Diagnostic Monitor log.
