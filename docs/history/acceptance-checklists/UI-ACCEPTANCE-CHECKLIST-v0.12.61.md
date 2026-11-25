# Rush ID Maker — UI Acceptance Checklist (v0.12.61)

Use this checklist on the normal Windows workstation. v0.12.60 remains the accepted pilot rollback baseline until this candidate is visually/operator accepted.

## A. Step 1 information architecture

- [ ] In Rush mode, **Additional details** and **History & reprint** appear as two separate collapsible cards.
- [ ] Opening Additional details does not automatically open History & reprint.
- [ ] Opening History & reprint does not expose or move the customer-entry fields into the History panel.
- [ ] Customer name/mobile/reference persist normally.
- [ ] History search, Use Customer, Reprint, Export and Delete Data still work.

## B. Right sidebar

- [ ] Right rail title is **Job at a glance** and is visually readable without horizontal clipping.
- [ ] Current step badge updates correctly: Step 1/4, Step 2/4, Step 3/4, Step 4/4.
- [ ] Step 1/2 do not show irrelevant package metrics.
- [ ] Step 3/4 show package/photo/sheet information when relevant.
- [ ] **Current step** message remains visible without opening Operator details.
- [ ] **Operator details** expands/collapses independently and contains processing/AI status.

## C. Step 3 workspace

- [ ] Framing canvas uses the main workspace width; there is no competing internal right sidebar.
- [ ] Final ID Quality remains visible immediately below the framing canvas.
- [ ] Photo Adjustments remains collapsible and all controls still work.
- [ ] Fit, zoom, pan, rotate, Auto Frame, Guides, Undo and Redo still work.
- [ ] Step 3 viewport remains stable while controls are used.

## D. Responsive/visual checks

- [ ] At the normal production window size, the main workflow remains wider than the right rail.
- [ ] At a narrower window (about 1100 px or less), the right rail stacks below the main workflow without overlap.
- [ ] History action buttons wrap without clipping.
- [ ] Keyboard focus remains visible on buttons, fields and native disclosure summaries.

## E. Production regression smoke test

- [ ] `npm run pilot:preflight:full` passes.
- [ ] `npm test` passes.
- [ ] Photo → Review → Package → Print completes.
- [ ] Step 4 remains 1800×1200 @ 300 DPI.
- [ ] One normal print succeeds.
- [ ] History → Reprint → Step 3 → Step 4 remains intact.
- [ ] No unexplained WARN/ERROR, PRELOAD, SECURITY or IPC_COMPUTE entries appear.

## Decision

Build tested: __________________  Date: __________________

Operator: ______________________

- [ ] PASS — promote v0.12.61 to accepted UI baseline.
- [ ] BLOCKED — retain v0.12.60 and record the issue.

Notes: ___________________________________________________________
