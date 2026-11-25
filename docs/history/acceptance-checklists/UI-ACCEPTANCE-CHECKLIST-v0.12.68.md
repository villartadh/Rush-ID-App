# v0.12.68 — Settings Visibility UI-Freeze Hotfix Acceptance Checklist

## A. Startup / identity
- [ ] App shows `v0.12.68 — Settings Visibility UI-Freeze Hotfix`.
- [ ] Diagnostic Monitor starts collapsed and continues capturing.

## B. Settings visibility in every workflow mode
- [ ] Rush: Administrator access is visible.
- [ ] Rush: Privacy & data management is visible and collapsed by default.
- [ ] Standard: Privacy & data management remains visible.
- [ ] Advanced: Privacy & data management remains visible.
- [ ] Opening/closing Privacy does not change operator workflow mode.

## C. Keyboard / accessibility regression
- [ ] Open Settings using keyboard only.
- [ ] Focus moves into Settings and is visibly outlined.
- [ ] Tab and Shift+Tab remain inside Settings.
- [ ] Enter/Space toggles Privacy & data management.
- [ ] Escape closes Settings.
- [ ] Focus returns to the Settings trigger.

## D. Production smoke
- [ ] Auto Frame reaches PASS when geometry allows.
- [ ] Mixed package renders correctly.
- [ ] Step 4 is 1800×1200 @ 300 DPI.
- [ ] Normal physical Print submits successfully.
- [ ] History → Reprint routes to Step 3.
- [ ] Reprint physical Print submits successfully.

## E. Diagnostics
- [ ] No legitimate ERROR/WARN/IPC_COMPUTE/SECURITY failures.
- [ ] Export/save the Diagnostic Monitor log.
