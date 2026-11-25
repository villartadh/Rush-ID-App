# UI/UX Audit — Rush ID Maker v0.12.61

## Audit basis

This review was performed against the accepted v0.12.60 source, the current HTML/CSS/renderer information architecture, and operator-recorded workflow footage. The audit treats Rush ID Maker as a production counter/workstation tool: primary actions must remain obvious, optional data must not compete with the photo workflow, and the operator must be able to understand job state at a glance.

## Priority findings

### P1 — Optional intake and History were coupled

`Customer details & history` combined two different operator intents in one disclosure. A walk-in operator who only wanted Reprint had to open customer-entry fields first, while a new job operator who wanted only customer metadata also exposed History.

**Implemented:** split into two independent native disclosures:

- **Additional details** — name, mobile, reference/purpose, job ID status.
- **History & reprint** — search, Use Customer, Reprint, Export and Delete Data.

In Rush mode both remain compact and History stays independent. Additional details opens automatically in Standard/Advanced modes; History is not forced open.

### P1 — Global right sidebar was too dense

The previous `Job Summary` mixed persistent job facts, current-step guidance and verbose processing details. On normal desktop footage the right rail was visually narrow, text-heavy, and competed with the main task.

**Implemented:** the right rail is now three levels:

1. **Job at a glance** — compact job/customer/photo/package metrics.
2. **Current step** — one visible action/status message.
3. **Operator details** — collapsible processing/AI/technical information.

Metrics are context-sensitive: ID/package counts are hidden during Photo/Review and become visible when relevant. The rail is widened to 312 px on large desktops and stacks below the workflow at <=1120 px.

### P1 — Step 3 had two competing sidebars

Step 3 contained an internal framing sidebar while the application also kept the global right rail. This split attention and reduced the working width of the photo-framing canvas.

**Implemented:** Step 3 framing is now single-column in the main workspace. `Final ID Quality` remains immediately below the framing canvas, while `Photo Adjustments` remains collapsible and expands into three columns on wide screens. The global right rail remains the only persistent application sidebar.

### P2 — History actions were visually crowded

History results could expose four actions in a constrained row.

**Implemented:** action buttons now wrap cleanly, Reprint has primary visual emphasis, and narrow screens switch to a two-column action grid.

### P2 — Sidebar showed irrelevant information too early

Photo/Review steps exposed package metrics before they were actionable.

**Implemented:** step-aware metric visibility using `data-workflow-step`.

## What was intentionally not changed

- Four-step workflow: Photo → Review → Package → Print.
- YuNet/MODNet/background-processing behavior.
- Auto Frame and framing mathematics.
- Package generation, sheet packing, 4×6 preview, 1800×1200 @ 300 DPI raster, PrintFab/Windows printing.
- Reprint Step 3 review gate.
- Photo Vault/history persistence, admin/privacy controls, diagnostics.

## Remaining UI debt for a later release

1. `styles.css` and `ui.css` still contain overlapping historical rules. They work because `ui.css` is the final design-system layer, but consolidation would reduce precedence risk.
2. Step 3 Package controls remain long when custom templates, presets and manual spacing are all used. A later pass can group these into clearer `Template`, `Package`, and `Sheet layout` disclosures after this information-architecture release is accepted.
3. Settings currently focuses on privacy/admin. If printer profiles or operator preferences become first-class settings, the drawer should gain clear categories rather than becoming a long single panel.
4. Mode labels (Rush / Standard / Advanced) should be validated with actual operators to ensure the mental model is obvious without training.

## UX acceptance principle

v0.12.61 should be accepted only if operators can complete normal jobs with less visual scanning and no loss of discoverability. A prettier screen is not sufficient; the test is whether the primary action, current job state, History/Reprint, and advanced controls are easier to locate without changing production output.
