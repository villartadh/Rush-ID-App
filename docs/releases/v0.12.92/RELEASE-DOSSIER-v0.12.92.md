# Rush ID Maker v0.12.92 Release Dossier

## Release identity and status

**Release:** v0.12.92  
**Title:** Package & Layout Regression Foundation  
**State:** Engineering candidate - regression foundation only  
**Accepted baseline:** v0.12.91  
**Rollback baseline:** v0.12.90  
**Frozen UI / physical-print reference:** v0.12.69

Formal accepted evidence: `docs/acceptance/ACCEPTANCE-RECORD-v0.12.91.md`.

## Executive summary

v0.12.91 is the accepted synchronized baseline after Windows session `LDC-20260929115107-90EFFF` passed One-Click UI automation, exact 6x4 Print-to-PDF proof, cleanup, visual/privacy review and support-archive integrity. Its support ZIP SHA-256 is `aca425d9729e7f3fe0015e0df26227ba5fbd20dc81a0537152fe40d0851e3cf6`.

v0.12.92 opens the next documented product-development milestone: **Package Engine -> Layout Engine hardening**. This release intentionally changes no production `src/` code. It establishes deterministic regression coverage first so later layout changes can be measured against protected behavior rather than judged only by visual inspection.

## Scope and protected contracts

In scope:
- protect accepted v0.12.91 production bytes as the current source baseline;
- add deterministic package/layout regression fixtures and stress cases;
- verify quantity accounting, sheet-count boundaries, usable-area bounds, no overlap, impossible items, rotation locks and deterministic replay;
- verify preview and print-raster paths consume the same `getLayout()` result;
- retain fixed 4x6 / 1800x1200 / 300-DPI raster contract;
- synchronize v0.12.92 plan, preflight, release wiring, documentation, manifests and packaging.

Out of scope:
- changes to `src/layout/layout-engine.js` or any production `src/` file;
- package UX redesign;
- physical-placement algorithm changes;
- print raster, print geometry, Windows print handoff or Epson behavior;
- History/Reprint or business/pricing features;
- application-data Restore.

Protected production contract: **63/63 production files must exactly match accepted v0.12.91; authorized production changes = 0.**

## Problem statement and root cause

The package/layout subsystem is the next planned product area, but its existing automated coverage is mainly smoke-level. Before changing placement behavior, the project needs durable invariants that detect clipping, overlap, quantity loss/duplication, nondeterminism, boundary regressions and preview/print divergence. The root issue is insufficient regression depth, not a confirmed production-layout defect.

## Methods / implementation

1. Preserve accepted v0.12.91 unchanged and clone it into v0.12.92.
2. Formalize v0.12.91 acceptance with exact Windows session/hash evidence.
3. Generate `protected-baseline-v0.12.91.json` from all 63 accepted production files.
4. Add `package-layout-regression-foundation-v0.12.92.test.js`.
5. Cover named boundary fixtures: 2x2, 1x1, 3x2, mixed packages, manual spacing, locked orientation and oversize impossible items.
6. Run 40 deterministic stress cases across multiple sizes, quantities, margin/gap combinations and rotation modes.
7. Assert shared layout use in preview/print paths and preserve 4x6/300-DPI raster mapping.
8. Run preflight, complete historical regression, LDC gates, source-manifest/package integrity and fresh extraction.

## Installation, update, and rollback

- Keep accepted v0.12.91 intact.
- Extract v0.12.92 to a separate folder.
- Launch `START-RUSH-ID-MAKER.bat`.
- LDC must show **Candidate v0.12.92**, **Accepted baseline v0.12.91**, **Rollback v0.12.90**.
- If exact-package validation fails, return to intact v0.12.91. No data migration is introduced.

## Operator manual

For Windows acceptance of v0.12.92:
1. Confirm candidate/baseline/rollback labels.
2. Run **Run One-Click Automatic Test**.
3. Require UI automation and exact 6x4 Print-to-PDF proof to PASS.
4. Review visual/privacy evidence.
5. Create Support Archive and return it for audit.
6. Do not repeat the 100%/125%/150% scaling cycle unless a new visible/scaling defect appears; v0.12.92 changes no production UI or scaling controller.

## Testing strategy and actual results

New v0.12.92 regression foundation:
- 10 named package/layout fixtures;
- 40 deterministic stress cases;
- total-photo accounting and placed+impossible equality;
- unique item/copy placement identity;
- bounds checks against usable 6x4 area after margins;
- no placement overlap within a sheet;
- exact boundary sheet-count cases for 2x2, 1x1 and 3x2;
- locked-orientation no-rotation checks;
- oversize item impossible-path checks;
- deterministic replay equality;
- shared preview/print `getLayout()` contract;
- fixed 300-DPI 6x4 raster coordinate mapping.

Focused v0.12.92 suite: PASS (10 named fixtures + 40 deterministic stress cases). Preflight: PASS with 0 required failures. Complete historical regression: PASS through v0.12.92. Targeted LDC session `LDC-20260929140635-6E526D`: PENDING HUMAN. Full LDC session `LDC-20260929140647-616059`: PENDING HUMAN. Production-source protection: 63/63 accepted v0.12.91 files unchanged, 0 authorized production changes.

## Automatic Test Gate and Print-to-PDF evidence

v0.12.92 reuses the accepted Playwright/Electron journey and exact 6x4 Print-to-PDF proof. Print geometry is unchanged. The new package/layout suite runs in the deterministic regression phase before native UI/PDF checks.

## Acceptance and remaining operator checks

Promotion requires:
- focused package/layout foundation tests PASS;
- complete historical regression PASS;
- source/package/fresh-extraction integrity PASS;
- exact-package Windows One-Click UI automation PASS;
- exact 6x4 Print-to-PDF PASS;
- visual/privacy/support audit PASS.

Native 100%/125%/150% scaling is not required because no production UI or scaling-controller behavior changed. Physical Epson/USB-camera testing is not required because no device-sensitive behavior changed.

## Privacy, diagnostics, and evidence handling

Operator-facing LDC/App Status remains plain language. Full sanitized technical evidence stays in archived reports/support packages. No customer photos or customer data are added to source/release artifacts.

## Known issues and limitations

- v0.12.92 does not claim the Layout Engine has been hardened; it only establishes regression coverage.
- The current packing algorithm is protected as observed behavior, not mathematically proven globally optimal packing.
- Print-to-PDF does not prove physical Epson output.
- Application-data Restore remains intentionally disabled pending a separately accepted release.

## Recovery and support

Rollback is accepted v0.12.91. Preserve v0.12.90 as older rollback and v0.12.69 as frozen UI/physical-print reference. Preserve failed/superseded candidates and their evidence for diagnosis.

## Traceability

| Requirement | Implementation | Automated evidence | Native/operator evidence |
| --- | --- | --- | --- |
| LAYOUT92-01 Protect accepted baseline | `protected-baseline-v0.12.91.json` | 63/63 source protection | package audit |
| LAYOUT92-02 Quantity integrity | v0.12.92 regression suite | named + stress cases | not required |
| LAYOUT92-03 No clipping/overlap | invariant checks | bounds + overlap assertions | later visual layout hardening |
| LAYOUT92-04 Deterministic packing | deterministic replay | deep equality across all fixtures | not required |
| LAYOUT92-05 Preserve print geometry | preview/print contract assertions | 6x4/300-DPI checks | One-Click PDF proof |
| LAYOUT92-06 No production change | exact protected-source hashes | source-protection test | Windows One-Click |

## IMRAD technical report

### Introduction
The next documented Rush ID Maker product milestone is Package Engine and Layout Engine hardening. Changing placement code without durable invariants would risk physical-layout regressions and make later optimization difficult to evaluate.

### Methods
Accepted v0.12.91 was cloned without production changes. A deterministic regression matrix was built around known package sizes and fixed stress combinations. Each result is checked for accounting, bounds, overlap, orientation behavior, repeatability and preview/print path consistency.

### Results
The initial v0.12.92 focused suite passes 10 named fixtures plus 40 deterministic stress cases. Accepted production source remains byte-identical to v0.12.91.

### Discussion
This release intentionally does not optimize packing. It establishes a measurable baseline first. Future Layout Engine hardening may change sheet count or placement only when the change is intentional, documented, compared against these invariants, and followed by print regression where physical output contracts are affected.

## Conclusions and recommendations

Use v0.12.92 only as the regression foundation candidate. After Windows acceptance, the next layout-hardening candidate may modify the production Layout Engine under a narrowly authorized scope. Business/pricing remains deferred until core package/layout reliability is complete.

## Checksums and evidence references

Accepted v0.12.91 Support-LDC ZIP SHA-256: `aca425d9729e7f3fe0015e0df26227ba5fbd20dc81a0537152fe40d0851e3cf6`  
Accepted v0.12.91 session: `LDC-20260929115107-90EFFF`  

v0.12.92 source/handoff/support hashes are generated at packaging/runtime gates and kept separate.
