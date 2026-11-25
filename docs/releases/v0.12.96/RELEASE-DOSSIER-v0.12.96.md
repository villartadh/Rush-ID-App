# Rush ID Maker v0.12.96 - One-Click Current-Title Stale-Check Collision Hotfix

## Release identity and status

**Release:** v0.12.96  
**Status:** ENGINEERING CANDIDATE / PENDING WINDOWS ACCEPTANCE  
**Accepted baseline:** v0.12.94  
**Rollback baseline:** v0.12.93  
**Frozen UI/physical-print reference:** v0.12.69

## Executive summary

v0.12.96 repairs a false-negative One-Click acceptance check discovered in the exact Windows v0.12.95 run. The application opened correctly as v0.12.95 and AUTO-002 passed, but AUTO-002B treated the legitimate current title `Accepted Baseline Promotion + Release Metadata Synchronization` as stale because v0.12.91 had used the same title. v0.12.96 changes only LDC automation logic and release controls; production `src/` behavior is unchanged.

## Scope and protected contracts

- All 63 production files must match accepted v0.12.94 byte-for-byte.
- No photo, layout, raster, PDF, print, UI, scaling, history or device behavior may change.
- Genuine stale versions/titles must still be detected.
- The exact current release version/title/label must never be rejected as stale.

## Problem statement and root cause

Windows Support-LDC session `LDC-20260930024314-6BB017` passed application startup and the exact v0.12.95 version/title assertion. The following stale-wording step failed because its static forbidden list contained the same human-readable title used by the current release. The stale check lacked awareness of the current release identity, so a legitimate reused title became a false positive.

## Methods / implementation

- Added pure `stale-release-guard.js` release-identity parsing/filtering.
- Integrated the guard into Playwright `assertTextNotContainsAny`.
- The guard excludes only the exact current version token, exact current title, and exact current label derived from AUTO-002.
- All other configured stale version/title strings remain enforceable.
- Added a deterministic regression reproducing the v0.12.95/v0.12.91 repeated-title collision plus real stale controls.
- Updated package/preflight/current plan/documentation to v0.12.96.

## Installation, update, and rollback

Extract v0.12.96 into a new folder and run `START-RUSH-ID-MAKER.bat`. Keep accepted v0.12.94 untouched. If v0.12.96 fails, preserve its evidence and return to v0.12.94.

## Operator manual

Run the LDC One-Click Automatic Test, review visual evidence/privacy status, then create a Support Archive. Do not repeat 100/125/150 scaling or a physical Epson print because production behavior is unchanged.

## Testing strategy and actual results

Engineering results: focused v0.12.96 regressions PASS; preflight PASS with 0 required failures; complete historical regression PASS through v0.12.96; protected production source 63/63 accepted v0.12.94 files unchanged with 0 authorized changes. Targeted LDC `LDC-20260930025816-2A9703` and full LDC `LDC-20260930025824-CB7251` completed with engineering phases PASS and remain PENDING HUMAN only for exact Windows UI/PDF/support evidence.

## Automatic Test Gate and Print-to-PDF evidence

The v0.12.96 plan retains the 28-step Electron journey and exact 6x4 Print-to-PDF proof. The protected PDF contract remains 1800x1200 at 300 DPI and 432x288 pt MediaBox. AUTO-002B now uses current-release-aware stale filtering.

## Acceptance and remaining operator checks

Required: exact v0.12.96 Windows One-Click UI/PDF PASS, visual/privacy review PASS, support archive integrity PASS. OS scaling and a new physical Epson print are not required.

## Privacy, diagnostics, and evidence handling

Operator-facing status remains plain language. Full sanitized technical evidence stays in gated reports/support archives. Visual evidence requires operator privacy review before export.

## Known issues and limitations

v0.12.95 is failed/superseded by this hotfix. Promotion remains blocked until exact-package Windows evidence is reviewed.

## Recovery and support

Accepted v0.12.94 remains untouched and is the immediate recovery source until v0.12.96 is accepted.

## Traceability

- Failed Windows session: `LDC-20260930024314-6BB017`.
- v0.12.95 support ZIP SHA-256: `e5bca26e9eb1a5d241a71a7383707408fdc7f7bf808e5259264e1b6b9e068481`.
- Failure: AUTO-002B false-positive on current title; UI/PDF downstream safely blocked.
- Production protection target: 63/63 accepted v0.12.94 files unchanged, 0 authorized changes.

## IMRAD technical report

### Introduction
A stale-release detector must reject old identities without rejecting a legitimate current release when a human-readable title is intentionally reused.

### Methods
The failed v0.12.95 Windows evidence was reproduced against the static forbidden list. A pure identity parser/filter was introduced and integrated into the One-Click runner. Regression controls cover both the repeated-current-title case and genuine stale version/title text.

### Results
Focused, preflight and full historical regressions PASS. Targeted LDC `LDC-20260930025816-2A9703` and full LDC `LDC-20260930025824-CB7251` complete successfully on the engineering host. Exact Windows UI/PDF/support validation remains pending. The current-title collision regression proves the exact current title is allowed while genuine stale version/title controls still fail.

### Discussion
The fix is deliberately limited to test semantics. Production app behavior is protected byte-for-byte, avoiding unnecessary risk to the accepted Layout Engine and print output.

## Conclusions and recommendations

Promote only after exact Windows One-Click UI/PDF/support evidence passes. Then clone the accepted v0.12.96 baseline for the next scoped product release.

## Checksums and evidence references

Engineering sessions: targeted `LDC-20260930025816-2A9703`; full `LDC-20260930025824-CB7251`. Final artifact SHA-256 values are generated after exact-byte packaging.
