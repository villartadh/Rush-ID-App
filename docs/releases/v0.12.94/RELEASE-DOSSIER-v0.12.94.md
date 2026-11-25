# Rush ID Maker v0.12.94 Release Dossier

## Release identity and status

**Release:** v0.12.94  
**Title:** Layout Engine Numeric Placement Hardening  
**State:** Engineering candidate - Layout Engine hardening  
**Accepted baseline:** v0.12.93  
**Rollback baseline:** v0.12.91  
**Frozen UI / physical-print reference:** v0.12.69

Formal accepted evidence: `docs/acceptance/ACCEPTANCE-RECORD-v0.12.93.md`.

## Executive summary

v0.12.94 is the first production Layout Engine hardening release after the accepted Package/Layout regression foundation. Deterministic comparison against the accepted v0.12.93 engine proved that cross-sheet placement scores were compared by serialized strings (`key.join(",")`) instead of numeric values. In realistic mixed packages this could choose a poorer existing sheet and require an unnecessary additional 4x6 sheet.

The release introduces a numeric lexicographic score-vector comparator. One realistic fixture (1x1 x8 + 1.5x1.5 x5 + 2x2 x4, margin/gap 0.05 in) improves from 3 sheets under accepted v0.12.93 behavior to 2 sheets while preserving bounds, no-overlap and quantity accounting.

## Scope and protected contracts

In scope: `src/layout/layout-engine.js` cross-sheet score ordering; targeted regression tests; current release/LDC metadata. Out of scope: renderer geometry mapping, PrintEngine, DPI, Windows printer handoff, photo processing, UI CSS, diagnostics, History/Reprint and business/pricing.

Protected production contract: 63 accepted v0.12.93 files; **one authorized production change** (`src/layout/layout-engine.js`), 62 expected unchanged.

## Problem statement and root cause

`bestPlacement()` correctly creates numeric score vectors. But when choosing between candidates on different existing sheets, the accepted engine converted the score vector plus sheet index to a comma-delimited string and compared strings. JavaScript string ordering is lexicographic, not numeric. Values such as multi-digit leftovers/capacities can therefore rank differently from the intended numeric heuristic.

## Methods / implementation

1. Clone accepted v0.12.93.
2. Preserve its 63 production hashes as the protected baseline.
3. Add `compareScoreVectors(a,b)` using numeric EPS-aware lexicographic ordering.
4. Reuse that comparator both within `bestPlacement()` and across sheets.
5. Add deterministic regression fixtures, including a realistic mixed ID package.
6. Run v0.12.92 Package/Layout foundation, full historical regression, LDC gates, source/package integrity and fresh extraction.
7. Require exact-package Windows One-Click UI/PDF and targeted physical Epson regression before promotion.

## Installation, update, and rollback

Keep v0.12.93 intact; extract v0.12.94 separately and launch `START-RUSH-ID-MAKER.bat`. If any gate fails, preserve v0.12.94 evidence and return to v0.12.93.

## Operator manual

Run One-Click Automatic Test. Review screenshots/privacy and export the Support Archive. Then create the targeted mixed package: 1x1 x8, 1.5x1.5 x5, 2x2 x4; Manual spacing; margin 0.05 in; gap 0.05 in. Confirm the app reports 2 sheets. Print both on 4x6 paper at Actual Size/100% and confirm correct physical sizes with no overlap/clipping.

## Testing strategy and actual results

Engineering checks include the v0.12.94 numeric-placement regression, v0.12.92 foundation (10 named fixtures + 40 deterministic stress cases), source protection, release wiring, preflight, full historical regression, targeted/full LDC gates, source integrity, fresh extraction and packaging integrity. Focused v0.12.94 tests PASS; preflight PASS with 0 required failures and 4 expected non-Windows runtime advisories; complete historical regression PASS. Corrected targeted LDC session `LDC-20260930002548-52B728` and full LDC session `LDC-20260930002556-F9E962` are both `PENDING HUMAN`. The full gate explicitly marks targeted physical Epson output PENDING and required for acceptance.

## Automatic Test Gate and Print-to-PDF evidence

Windows One-Click must PASS UI_AUTOMATION and exact one-page 6x4 Print-to-PDF. The fixed 4x6 / 1800x1200 / 300-DPI raster mapping remains protected. Print-to-PDF alone is insufficient for this release because package placement coordinates changed. The LDC acceptance report now derives the physical-print requirement from the current release plan, so v0.12.94 cannot be reported ready for acceptance while the targeted Epson check remains incomplete.

## Acceptance and remaining operator checks

Promotion requires all engineering checks, Windows One-Click UI/PDF, visual/privacy/support audit, and targeted physical Epson output for the mixed-package regression. OS 100/125/150 scaling is not required because CSS/window scaling behavior is unchanged.

## Privacy, diagnostics, and evidence handling

Operator-facing status remains plain-language. Full sanitized technical evidence remains in protected archives. No customer data is required for regression fixtures.

## Known issues and limitations

The packer remains a deterministic heuristic, not a proof of globally optimal bin packing. This release fixes the proven numeric ordering defect only. Application-data Restore remains disabled pending a separate accepted release.

## Recovery and support

Rollback is accepted v0.12.93. Preserve v0.12.91 as older rollback and v0.12.69 as frozen UI/physical-print reference.

## Traceability

| Requirement | Implementation | Automated evidence | Native/operator evidence |
| --- | --- | --- | --- |
| LAYOUT94-01 Numeric score ordering | `compareScoreVectors()` | v0.12.94 regression | physical mixed package |
| LAYOUT94-02 2-sheet realistic fixture | layout engine | v0.12.94 regression | app preview + print |
| LAYOUT94-03 Preserve invariants | shared packer schema | v0.12.92 foundation | One-Click |
| LAYOUT94-04 Scoped production change | protected v0.12.93 manifest | source protection | support audit |
| LAYOUT94-05 Preserve physical geometry | renderer/PrintEngine unchanged | PDF/history regression | Epson output |

## IMRAD technical report

### Introduction

Mixed-size ID packages depend on deterministic ranking among valid placements. A numeric heuristic must be compared numerically; string serialization can change ranking and waste paper.

### Methods

The accepted engine was compared against an otherwise identical numeric-comparator variant across deterministic mixed-package matrices. Reproducible cases with fewer required sheets were isolated, then encoded as regression tests before modifying production code.

### Results

The realistic fixture 1x1 x8 + 1.5x1.5 x5 + 2x2 x4 at 0.05-in margin/gap changes from 3 sheets under the old comparator to 2 sheets under numeric ordering, with all 17 copies placed, no impossible items and no overlap.

### Discussion

This is a narrow heuristic-correctness fix rather than a new packing algorithm. It reduces unnecessary sheet use in proven cases while retaining all established layout and print contracts. Because placement coordinates change, physical output remains an acceptance requirement.

## Conclusions and recommendations

Promote only after Windows UI/PDF/support evidence and targeted Epson output pass. Continue additional Layout Engine hardening from the accepted version, one proven defect at a time.

## Checksums and evidence references

Accepted v0.12.93 Support-LDC session: `LDC-20260929144356-34FEDD`.  
Accepted v0.12.93 Support ZIP SHA-256: `b2695ce7342590767b44608d6ece4acc6627fbe6c728dcf34afc42888942154f`.

v0.12.94 corrected targeted engineering session: `LDC-20260930002548-52B728`.  
v0.12.94 corrected full engineering session: `LDC-20260930002556-F9E962`.  
Preflight: PASS, 0 required failures, 4 advisories.  
The source/handoff/support hashes are generated at packaging/runtime gates and kept separate.
