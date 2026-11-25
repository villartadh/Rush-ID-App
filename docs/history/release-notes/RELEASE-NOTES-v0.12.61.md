# Rush ID Maker v0.12.61 — UI Information Architecture & Right-Rail Refinement

## Baseline

- **Accepted pilot baseline / rollback:** v0.12.60.
- v0.12.60 passed strict workstation preflight with 0 failures / 0 advisories, normal physical 4×6 printing, and physical History → Reprint printing.

## Purpose

Reduce visual scanning and operator clutter without changing production photo, framing, layout, persistence or print behavior.

## Implemented

- Split Step 1 `Customer details & history` into independent **Additional details** and **History & reprint** collapsibles.
- Rebuilt the global right rail as **Job at a glance** + always-visible **Current step** + collapsible **Operator details**.
- Made right-rail metrics step-aware so package metrics are hidden until relevant.
- Widened the desktop right rail to 312 px and moved it below the workflow at <=1120 px.
- Removed the competing internal Step 3 sidebar: framing canvas now uses the main width; quality remains below it; Photo Adjustments stays collapsible.
- Improved History result action wrapping and emphasized Reprint.
- Added `docs/UI-UX-AUDIT-v0.12.61.md` and `UI-ACCEPTANCE-CHECKLIST-v0.12.61.md`.
- Added `tools/pilot-preflight-v0.12.61.js` and `tests/ui-information-architecture-v0.12.61.test.js`.

## Not changed

No intentional changes to Electron 44.2.0 security, YuNet, MODNet, Auto Frame, guide logic, package math, pagination, persistence, Photo Vault, Reprint routing, 4×6 sheet composition, 1800×1200/300-DPI print raster, or Windows/PrintFab printing.

## Acceptance

This is a UI candidate. Keep v0.12.60 as rollback until the Windows operator completes `UI-ACCEPTANCE-CHECKLIST-v0.12.61.md`, `npm run pilot:preflight:full`, the full test suite, and a normal + Reprint smoke test.
