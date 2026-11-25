# Rush ID Maker v0.12.62 — Visual Hierarchy & Operator Efficiency

## Baseline
Accepted pilot baseline / rollback: **v0.12.60**. v0.12.62 supersedes the unaccepted v0.12.61 UI candidate.

## Implemented
- Right rail reordered to be **task-first**: current step and operator guidance appear before static job metadata.
- Added step-specific guidance text for Photo, Review, Package and Print.
- Replaced dashboard-like job metric cards with compact identity rows.
- Package facts appear only in Package/Print and stay compact.
- Ordinary workflow guidance uses neutral brand styling instead of a success-green treatment.
- Back and Test Print actions use secondary visual hierarchy; Continue/Auto Frame/Print remain primary.
- Step 3 Auto Frame receives the strongest framing-control emphasis; fine tools remain secondary.
- Additional details and History & reprint remain independent collapsibles.
- Narrow desktop right rail becomes a two-column summary before stacking to one column on small widths.
- Added strict UI audit, Windows UI acceptance checklist, v0.12.62 pilot preflight, and regression contract.

## Not changed
No intentional changes to Electron/security, YuNet, MODNet, Auto Frame mathematics, framing transforms, package layout/pagination, persistence, Photo Vault, History/Reprint behavior, 4×6 sheet composition, 1800×1200/300-DPI raster or Windows/PrintFab printing.

## Acceptance
Keep v0.12.60 as rollback until `pilot:preflight:full`, full `npm test`, and `UI-ACCEPTANCE-CHECKLIST-v0.12.62.md` pass on Windows.
