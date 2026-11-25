# v0.12.69 Final UI Freeze Acceptance Checklist

Use this checklist on the target Windows workstation before declaring the UI frozen.

## 1. Automated gate
- [ ] `npm run pilot:preflight:full` = PASS with 0 required failures.
- [ ] `npm test` completes through `test:v0.12.69`.

## 2. Step 3 quality confirmation
- [ ] Auto Frame reaches **PASS** and Continue goes directly to Step 4 without a confirmation.
- [ ] Manually move the framing until Final ID Quality becomes **CHECK**.
- [ ] Continue opens **Quality check needs review**.
- [ ] **Return to framing** is the safer primary/default action and returns focus to Auto Frame.
- [ ] Press `Escape` in the confirmation: it closes and returns to framing.
- [ ] Open the confirmation again and choose **Continue anyway**: Step 4 opens.
- [ ] Diagnostic Monitor records `Quality CHECK confirmation opened` and either cancellation or override acceptance.

## 3. Settings keyboard-only acceptance
- [ ] Use keyboard to focus **Settings** and press Enter/Space.
- [ ] Focus enters the dialog on **Close** with a visible focus outline.
- [ ] Tab traverses controls without escaping the Settings dialog.
- [ ] Shift+Tab wraps in the reverse direction.
- [ ] Press Escape: Settings closes and focus returns to the Settings button.
- [ ] Diagnostic Monitor records Settings dialog open and focus restoration.

## 4. Windows scaling / effective viewport acceptance
At each checkpoint, verify no clipped primary controls, no horizontal page scrolling, Step 3 canvas remains usable, right rail does not cover the workspace, and Step 4 Print remains reachable.

- [ ] 1920×1080 at 100% scaling.
- [ ] 1366×768 at 100% scaling.
- [ ] 1920×1080 at 125% scaling (or equivalent effective viewport).
- [ ] 1920×1080 at 150% scaling (or equivalent effective viewport).
- [ ] Export Diagnostic Monitor log and confirm `UI_VIEWPORT` entries include width, height, devicePixelRatio and checkpoint.

## 5. Production smoke/freeze path
- [ ] Diagnostic Monitor starts collapsed and captures events while collapsed.
- [ ] Step 2 Keep Original and Remove Background paths remain correct.
- [ ] Package 1 mixed-size job produces the expected 4×6 preview.
- [ ] Step 4 remains 1800×1200 @ 300 DPI.
- [ ] Normal physical Print succeeds.
- [ ] History → Reprint → Step 3 review → Step 4 → physical Print succeeds.
- [ ] No genuine `ERROR`, `WARN`, `IPC_COMPUTE`, or `SECURITY` failures are present, excluding documented operator-intent warnings such as an accepted CHECK override.

## Acceptance
Promote v0.12.69 to **UI-FROZEN BASELINE** only after all relevant checks above pass. Until then, keep v0.12.68 as the current accepted UI-development baseline and v0.12.60 as the proven pilot/production rollback baseline.
