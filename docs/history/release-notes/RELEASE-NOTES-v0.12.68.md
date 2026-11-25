# Rush ID Maker v0.12.68 — Settings Visibility UI-Freeze Hotfix

## Purpose
Close the v0.12.67 UI-freeze blocker where the Settings **Privacy & data management** disclosure disappeared in Rush mode.

## Changes
- Removes the generic `advancedDetails` workflow-mode class from the Privacy & data management Settings disclosure.
- Keeps Privacy & data management visible and collapsed by default in Rush, Standard, and Advanced modes.
- Preserves Administrator access as a separate Settings section above Privacy & data management.
- Makes the v0.12.67 historical regression test forward-compatible with newer 0.12.x versions.
- Adds v0.12.68 regression coverage ensuring Settings visibility is not coupled to workflow complexity mode.
- Updates the runtime release subtitle to `v0.12.68 — Settings Visibility UI-Freeze Hotfix`.

## Frozen production contracts
No intentional changes to Electron security, YuNet, MODNet, Auto Frame math, framing transforms, Photo Vault, persistence, package layout/pagination, Reprint routing, or 4×6 1800×1200 @ 300-DPI printing.
