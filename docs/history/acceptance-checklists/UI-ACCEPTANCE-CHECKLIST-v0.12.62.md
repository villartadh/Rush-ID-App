# Rush ID Maker v0.12.62 — UI Acceptance Checklist

Use v0.12.60 as the accepted pilot rollback baseline until this UI candidate is accepted.

## A. Startup and regression safety
- [ ] `npm run pilot:preflight:full` returns PASS with 0 required failures.
- [ ] `npm test` passes completely.
- [ ] App starts as v0.12.62 with Electron 44.2.0 and sandbox enabled.
- [ ] No legitimate `ERROR`, `WARN`, `IPC_COMPUTE`, or `SECURITY` failure appears during the normal smoke test.

## B. Step 1 — intake clarity
- [ ] **Additional details** and **History & reprint** are separate collapsibles.
- [ ] Opening one does not require opening the other.
- [ ] Customer fields remain readable and usable with long values.
- [ ] History results are readable; Reprint is visually stronger than utility actions; Delete Data remains clearly destructive.
- [ ] Continue to Review remains the dominant workflow action.

## C. Right rail — all four steps
- [ ] The top of the rail immediately shows the current step and what the operator should do next.
- [ ] Job metadata does not overpower the current task.
- [ ] Package facts are absent in Photo/Review and appear in Package/Print.
- [ ] Operator details stays collapsed unless intentionally opened.
- [ ] Ordinary workflow guidance is neutral/brand colored, not falsely shown as a green success state.
- [ ] No text clipping or overlapping occurs at normal Windows desktop size.

## D. Step 3 — framing efficiency
- [ ] Framing canvas remains the main visual focus.
- [ ] Auto Frame is the most prominent framing action.
- [ ] Fit, zoom, pan, rotate, undo/redo and Guides remain easy to reach.
- [ ] Guides toggle works.
- [ ] Auto Frame still reaches PASS on the known square test photo.
- [ ] Photo Adjustments remains collapsible and does not compete with the canvas.

## E. Step 4 — print hierarchy
- [ ] Actual Print Preview remains clear and unchanged.
- [ ] Print is visually stronger than Print Test Page.
- [ ] 4×6 · 1800×1200 · 300 DPI remains correct.
- [ ] Physical print succeeds.
- [ ] History → Reprint → Step 3 → Step 4 → Print succeeds.

## F. Responsive spot checks
- [ ] At a narrower desktop width, the right rail moves below the main workflow without squeezing the work area.
- [ ] In the stacked state, current task and job facts remain readable.
- [ ] At small width, controls wrap without horizontal overflow.

## Acceptance record
- Operator: ____________________
- Date: ____________________
- Result: PASS / FAIL
- Notes: ____________________
