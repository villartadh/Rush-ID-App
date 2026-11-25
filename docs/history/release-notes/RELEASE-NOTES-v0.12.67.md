# Rush ID Maker v0.12.67 — Final UI Freeze Validation

## Purpose
Close the UI modernization cycle with final release-identity, accessibility, Settings-dialog, and scaled-workspace contracts before freezing the interface for production deployment work.

## Changes
- Fixes the stale visible application subtitle. Runtime now shows `v0.12.67 — UI Freeze Validation`.
- Adds explicit `aria-expanded=false` to the Settings trigger and `aria-describedby` to the Settings dialog.
- Locks Settings keyboard behavior: focus enters the dialog, Tab/Shift+Tab stay within it, Escape closes it, and focus returns to the opening control.
- Locks current-step accessibility through `aria-current=step`.
- Validates the existing 1280/1120/760 responsive breakpoints against Windows 100%/125%/150% effective workspaces.
- Makes the v0.12.66 historical test forward-compatible so later releases do not recreate mutable-version regression failures.

## Frozen production contracts
No intentional changes to Electron security, YuNet, MODNet, Auto Frame math, framing transforms, Photo Vault, persistence, package layout/pagination, Reprint routing, or 4×6 1800×1200 @ 300-DPI printing.
