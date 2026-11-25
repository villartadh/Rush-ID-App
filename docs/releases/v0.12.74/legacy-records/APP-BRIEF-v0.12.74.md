# Rush ID Maker v0.12.74 — App Brief

**Release:** Source Housekeeping & LDC Single-Click Launch Hardening  
**Accepted baseline:** v0.12.73  
**Frozen behavior reference:** v0.12.69 UI/print baseline

## Objective
Reorganize the source/repository hierarchy without changing accepted operator behavior, and correct the LDC usability defect where operators report needing two clicks to launch/focus Rush ID Maker.

## Requirements
- **R074-01:** Historical release records are categorized under `docs/history/` instead of mixed at repository root.
- **R074-02:** Persistence implementations live under `src/infrastructure/persistence/` with compatibility shims for historical imports.
- **R074-03:** Application composition has a canonical `src/application/RushIdApplication.js` path with legacy shim.
- **R074-04:** Frozen renderer/layout/printing/preload/CSS files remain byte-for-byte unchanged from accepted v0.12.73.
- **R074-05:** LDC Launch / Focus works from one normal click, suppresses rapid duplicate requests, and preserves v0.12.73 single-instance focus recovery.
- **R074-06:** Full historical regression, preflight, LDC gate, archive integrity, and Windows UAT must pass before promotion.
