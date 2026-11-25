# Test Report — v0.12.61

## Automated result

PASS in the build environment:

- full `npm test` regression suite through v0.12.61;
- `tests/ui-design-contract.test.js`;
- `tests/ui-smoke.test.js`;
- `tests/ui-information-architecture-v0.12.61.test.js`;
- v0.12.57 runtime workflow regression harness;
- v0.12.58 Electron 44 compatibility;
- v0.12.59 Auto Frame optimizer;
- v0.12.60 pilot-readiness baseline contracts;
- v0.12.61 source-tree pilot preflight.

## New UI contracts

- Additional details and History/Reprint are independent disclosure regions.
- History search/results are not nested inside customer details.
- Right rail exposes Job at a glance, Current step and collapsible Operator details.
- Current step badge/name are synchronized by `updateWorkflowUI()`.
- Step-aware right-rail metrics reduce irrelevant information.
- Step 3 framing workspace is single-column to avoid dual-sidebars.

## Operator limitation

Static/automated tests cannot prove visual comfort or discoverability. Complete `UI-ACCEPTANCE-CHECKLIST-v0.12.61.md` on the actual Windows display before promotion. v0.12.60 remains rollback until acceptance.
