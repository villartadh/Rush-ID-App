# Rush ID Maker v0.12.95 - Accepted Baseline Promotion + Release Metadata Synchronization

## Release identity and status

**Release:** v0.12.95  
**Status:** ENGINEERING CANDIDATE / PENDING WINDOWS ACCEPTANCE  
**Accepted baseline:** v0.12.94  
**Rollback baseline:** v0.12.93  
**Frozen UI/physical-print reference:** v0.12.69

## Executive summary

v0.12.95 records and synchronizes the accepted v0.12.94 baseline after Windows One-Click UI/PDF and targeted physical Epson mixed-package acceptance. It changes no production behavior and authorizes zero `src/` changes.

## Scope and protected contracts

- All 63 production files must match accepted v0.12.94 byte-for-byte.
- No photo, layout, raster, PDF, print, UI, scaling, history or device behavior may change.
- v0.12.94 physical evidence remains the accepted Layout Engine output reference.

## Problem statement and root cause

After v0.12.94 acceptance, the distributed source still described v0.12.94 as a candidate and v0.12.93 as accepted. Continuing feature work before synchronizing those roles would create stale-baseline risk in protection, LDC, reports and future release decisions.

## Methods / implementation

- Added immutable `ACCEPTANCE-RECORD-v0.12.94.md`.
- Created exact `protected-baseline-v0.12.94.json` from all 63 accepted production files.
- Updated package/preflight/automation plan/LDC/handoff/current documentation to v0.12.95 with accepted v0.12.94 and rollback v0.12.93.
- Added durable baseline-sync/version/title/source-protection/documentation/packaging regressions.

## Installation, update, and rollback

Extract v0.12.95 into a new folder and run `START-RUSH-ID-MAKER.bat`. Keep accepted v0.12.94 untouched. Roll back by returning to the intact v0.12.94 folder.

## Operator manual

Run the LDC One-Click Automatic Test. Review visual evidence and privacy status, then create a support archive. Do not repeat 100/125/150 scaling or a physical Epson print because this release changes no production UI/layout/print behavior.

## Testing strategy and actual results

Engineering results: focused v0.12.95 regressions PASS; preflight PASS with 0 required failures; complete historical regression PASS through v0.12.95; protected production source 63/63 unchanged with 0 authorized changes. Targeted LDC session `LDC-20260930022820-7F0ACF` and full LDC session `LDC-20260930022823-E07B8F` both completed with engineering phases PASS and remain PENDING HUMAN only for exact Windows UI/PDF/support evidence. Fresh-extraction verification is required before distribution.

## Automatic Test Gate and Print-to-PDF evidence

The v0.12.95 One-Click plan retains the 28-step Electron journey and exact 6x4 Print-to-PDF proof. The protected PDF contract remains 1800x1200 at 300 DPI and 432x288 pt MediaBox.

## Acceptance and remaining operator checks

Required: exact v0.12.95 Windows One-Click UI/PDF PASS, visual/privacy review PASS, support archive integrity PASS. OS scaling and a new physical Epson print are not required.

## Privacy, diagnostics, and evidence handling

Operator-facing status remains plain language. Full sanitized technical evidence stays in gated reports/support archives. Visual evidence requires operator privacy review before export.

## Known issues and limitations

No product defect is introduced by this metadata-only candidate. Promotion remains blocked until exact-package Windows evidence is reviewed.

## Recovery and support

Accepted v0.12.94 remains untouched and is the immediate recovery source until v0.12.95 is accepted.

## Traceability

- Acceptance source: `docs/acceptance/ACCEPTANCE-RECORD-v0.12.94.md`.
- Windows accepted session for v0.12.94: `LDC-20260930011448-7FA005`.
- v0.12.94 support ZIP SHA-256: `0f63ee91bb6e9401d7c3024a8299b80b4f2d02033d06d27d79f561689ff4c6ef`.
- Production protection target: 63/63 unchanged, 0 authorized changes.

## IMRAD technical report

### Introduction
Baseline roles must be synchronized before new feature development so protected-source checks and release decisions refer to the actual accepted artifact.

### Methods
The accepted v0.12.94 source was cloned non-destructively. Acceptance evidence was recorded, a new exact source-protection manifest was generated, and all current release controls were synchronized without changing `src/`.

### Results
Focused, preflight and full historical regressions PASS. Targeted LDC `LDC-20260930022820-7F0ACF` and full LDC `LDC-20260930022823-E07B8F` completed successfully on the engineering host; native Windows UI/PDF remains pending human execution. Fresh-extraction verification is performed after final packaging.

### Discussion
This release intentionally adds no product functionality. Its value is reducing baseline ambiguity before the next Package/Layout or History/Reprint change.

## Conclusions and recommendations

Promote only after exact Windows One-Click UI/PDF/support evidence passes. Then clone the accepted v0.12.95 baseline for the next scoped product release.

## Checksums and evidence references

Engineering sessions: targeted `LDC-20260930022820-7F0ACF`; full `LDC-20260930022823-E07B8F`. Final artifact SHA-256 values are generated only after final source/handoff packaging.
