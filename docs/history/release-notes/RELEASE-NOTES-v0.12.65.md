# Rush ID Maker v0.12.65 — Regression Contract Hotfix

## Purpose

Correct the v0.12.64 full-suite failure discovered on the Windows test workstation without changing production photo, framing, layout, print, or UI behavior.

## Root cause

`tests/pilot-readiness-v0.12.60.test.js` asserted that the mutable current `TESTING.md` still contained the old v0.12.60 release heading. v0.12.64 correctly updated `TESTING.md` to describe the current release, so the historical test failed even though the application behavior was healthy.

## Fix

- Historical v0.12.60 validation now reads immutable `RELEASE-NOTES-v0.12.60.md`.
- Added v0.12.65 regression coverage to ensure old release tests do not depend on mutable current documentation.
- Preserved v0.12.64 collapsed Diagnostic Monitor, Step 2 state synchronization, step-aware right rail, neutral empty 4×6 preview, and Frame & Package UX.

## Not changed

No intentional changes to Electron/security, YuNet, MODNet, Auto Frame, Photo Vault, persistence, package layout/pagination, Reprint routing, 4×6 1800×1200/300-DPI raster generation, or Windows/PrintFab printing.

## Automated validation

- `npm run test:v0.12.60`: PASS
- `npm run test:v0.12.64`: PASS
- `npm run test:v0.12.65`: PASS
- full `npm test`: PASS through v0.12.65
- source-tree `npm run pilot:preflight`: PASS with 0 required failures and 3 expected clean-source advisories (Electron/YuNet/MODNet not bundled)
