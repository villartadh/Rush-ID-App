# Rush ID Maker — Current State v0.12.62

## Release status
- Candidate: **v0.12.62 — Visual Hierarchy & Operator Efficiency**.
- Accepted pilot baseline / rollback: **v0.12.60**.
- v0.12.62 supersedes the unaccepted v0.12.61 UI candidate and carries its information-architecture improvements forward.

## UI architecture
- Step 1 keeps **Additional details** and **History & reprint** as separate collapsibles.
- Right rail is task-first: current step + step guidance + current workflow message, then compact job identity, then step-aware package facts, then collapsible Operator details.
- Package facts are hidden in Photo/Review and shown in Package/Print.
- Step 3 uses one persistent global sidebar; framing canvas retains the main work area.
- Back/Test actions are secondary; Continue/Auto Frame/Print remain primary.

## Production invariants
No intentional changes to Electron 44.2.0 sandbox security, YuNet, MODNet, framing math, Auto Frame optimizer, layout/pagination, persistence, Photo Vault, Reprint routing, 4×6 raster or Windows print path.

## Validation
- Source-tree `pilot:preflight`: PASS, 0 required failures, expected clean-source advisories only.
- Full `npm test`: PASS through v0.12.62.
- Windows UI/operator acceptance remains pending.
