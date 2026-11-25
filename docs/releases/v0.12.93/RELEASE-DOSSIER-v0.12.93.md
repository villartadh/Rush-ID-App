# Rush ID Maker v0.12.93 Release Dossier

## Release identity and status

**Release:** v0.12.93  
**Title:** One-Click Automation Plan Version/Title Sync Hotfix  
**State:** Engineering candidate - One-Click release-wiring hotfix  
**Accepted baseline:** v0.12.91  
**Rollback baseline:** v0.12.90  
**Frozen UI / physical-print reference:** v0.12.69

Formal accepted evidence remains `docs/acceptance/ACCEPTANCE-RECORD-v0.12.91.md`.

## Executive summary

v0.12.92 successfully established the Package & Layout Regression Foundation in engineering, but its Windows One-Click acceptance run failed immediately at `AUTO-002`. The app correctly displayed `v0.12.92 - Package & Layout Regression Foundation`, while the v0.12.92 Playwright plan still expected the prior `v0.12.91 - Accepted Baseline Promotion + Release Metadata Synchronization` title. The failure safely blocked the remaining UI and PDF steps.

Support session `LDC-20260929141847-BCFDA2` is preserved as the authoritative failure evidence. Its support ZIP SHA-256 is `aff7e5420b3011f31484884093de883cb27aa0e88b3ed96bf948e7a09cb497d5`. Archive integrity and all 117 internal evidence entries verified successfully; privacy status is PASS.

v0.12.93 fixes only this release-control defect. It does not change production `src/` behavior, Package/Layout regression behavior, print geometry, or display-scaling behavior.

## Scope and protected contracts

In scope:
- synchronize package version/title and the current One-Click automation plan;
- require `AUTO-002` expected text to equal `v<package.version> - <package.releaseTitle>`;
- synchronize current preflight, release dossier, plan ID, release index, manifests and packaging metadata;
- preserve the v0.12.92 Package/Layout regression foundation;
- add a durable plan version/title synchronization regression;
- preserve accepted v0.12.91 production bytes exactly.

Out of scope:
- all production `src/` changes;
- Layout Engine algorithm changes;
- Package UI redesign;
- print raster, print geometry, Windows print handoff, Epson behavior;
- display-scaling controller changes;
- History/Reprint and business/pricing features.

Protected production contract: **63/63 production files must exactly match accepted v0.12.91; authorized production changes = 0.**

## Problem statement and root cause

Windows session `LDC-20260929141847-BCFDA2` launched the correct v0.12.92 application. `AUTO-001` passed. `AUTO-002` then failed because the plan expected the stale text `v0.12.91 - Accepted Baseline Promotion + Release Metadata Synchronization` while the app displayed the correct v0.12.92 title. The runner stopped safely, so PDF proof and later UI checks were blocked.

Root cause: the current automation plan's release number had been updated to v0.12.92, but the `AUTO-002.value`, plan ID/purpose text, and related current-release assertions were not fully synchronized. Existing version-sync tests checked `plan.release` but did not compare the expected UI title against the package release title.

## Methods / implementation

1. Preserve accepted v0.12.91 and failed v0.12.92 unchanged as references.
2. Clone exact v0.12.92 source into v0.12.93.
3. Set package/package-lock version to `0.12.93` and release title to `One-Click Automation Plan Version/Title Sync Hotfix`.
4. Create `plan-v0.12.93.json` with current plan ID, purpose, release, and exact `AUTO-002` title.
5. Add `automation-plan-version-title-sync-v0.12.93.test.js` so package version/title and `AUTO-002` must agree.
6. Route bootstrap/preflight to `pilot-preflight-v0.12.93.js`.
7. Preserve the Package/Layout regression foundation and accepted v0.12.91 production hashes.
8. Run focused tests, preflight, full historical regression, LDC engineering gates, source integrity, package integrity and fresh extraction.

## Installation, update, and rollback

- Keep accepted v0.12.91 intact.
- Extract v0.12.93 into a separate folder.
- Launch `START-RUSH-ID-MAKER.bat`.
- LDC must show **Candidate v0.12.93**, **Accepted baseline v0.12.91**, **Rollback v0.12.90**.
- If Windows validation fails, return to intact v0.12.91. No data migration is introduced.

## Operator manual

For Windows acceptance:
1. Run **Run One-Click Automatic Test**.
2. Confirm the application opens as `v0.12.93 - One-Click Automation Plan Version/Title Sync Hotfix`.
3. Require the full UI journey and exact 6x4 Print-to-PDF proof to PASS.
4. Review visual/privacy evidence.
5. Create the Support Archive and return it for audit.
6. Do not repeat 100%/125%/150% scaling unless a new visible/scaling defect appears; v0.12.93 changes no production UI or scaling controller.

## Testing strategy and actual results

Required engineering checks:
- current One-Click plan version/title synchronization;
- bootstrap/preflight synchronization;
- protected production source;
- retained LDC controls;
- documentation hierarchy;
- release packaging/source integrity;
- Package/Layout Regression Foundation from v0.12.92;
- complete historical regression.

Targeted LDC engineering session `LDC-20260929143357-93B9EA`: PENDING HUMAN. Full LDC engineering session `LDC-20260929143408-2A8DB5`: PENDING HUMAN. Native Windows UI/PDF remains pending exact-package Windows proof.

## Automatic Test Gate and Print-to-PDF evidence

The Windows acceptance gate must prove that the v0.12.93 plan reaches `AUTO-002` with the exact current title and then continues through the retained UI journey and `AUTO-PDF-001`. v0.12.92 did not reach PDF proof because the stale title assertion stopped the run safely.

The 4x6 / 1800x1200 / 300-DPI print contract is unchanged.

## Acceptance and remaining operator checks

Promotion requires:
- focused v0.12.93 synchronization tests PASS;
- Package/Layout regression foundation PASS;
- complete historical regression PASS;
- source/package/fresh-extraction integrity PASS;
- exact-package Windows One-Click UI automation PASS;
- exact one-page 6x4 Print-to-PDF PASS;
- visual/privacy/support audit PASS.

100%/125%/150% scaling is not required because no production UI/scaling behavior changed. Physical Epson/USB-camera testing is not required because device-sensitive behavior did not change.

## Privacy, diagnostics, and evidence handling

Operator-facing App Status and LDC remain plain-language. Full sanitized technical evidence remains in protected archives. The v0.12.92 failure support archive had privacy status PASS and 38 operator-reviewed visual files.

## Known issues and limitations

- v0.12.93 does not harden the Layout Engine; it only repairs One-Click release wiring.
- v0.12.92 is preserved as a failed Windows-acceptance candidate because its plan title was stale.
- Print-to-PDF does not prove physical Epson output.
- Application-data Restore remains intentionally disabled pending a separately accepted release.

## Recovery and support

Rollback is accepted v0.12.91. Preserve v0.12.90 as older rollback and v0.12.69 as frozen UI/physical-print reference. Preserve v0.12.92 support evidence for root-cause traceability.

## Traceability

| Requirement | Implementation | Automated evidence | Native/operator evidence |
| --- | --- | --- | --- |
| PLAN93-01 Current plan title | `plan-v0.12.93.json` AUTO-002 | version/title sync test | Windows One-Click |
| PLAN93-02 Current release wiring | package/preflight/dossier/plan | bootstrap sync test | startup |
| PLAN93-03 No production change | protected v0.12.91 manifest | 63/63 source protection | Windows One-Click |
| PLAN93-04 Preserve layout foundation | v0.12.92 regression suite | named + stress cases | not required |
| PLAN93-05 Preserve print geometry | retained PDF contract | regression + preflight | One-Click PDF proof |
| PLAN93-06 Preserve scaling | unchanged controller | historical regression | no repeat required |

## IMRAD technical report

### Introduction

A Windows acceptance gate can fail even when the application is correct if its automation plan carries stale release-specific expectations. Release metadata must therefore be treated as an executable contract, not documentation only.

### Methods

The failed v0.12.92 support archive was audited. The failure was localized to `AUTO-002`. v0.12.93 updates the current package/preflight/plan/release metadata and adds a direct assertion tying the plan's expected UI title to package version/title.

### Results

The v0.12.92 support archive verified cleanly but reported UI_AUTOMATION=FAIL and PDF_PRINT=FAIL because the runner stopped safely after the stale `AUTO-002` title expectation. v0.12.93 is designed to prevent recurrence before packaging.

### Discussion

The failure did not invalidate the Package/Layout regression foundation. It exposed a missing release-control invariant. The new regression makes that invariant explicit and durable.

## Conclusions and recommendations

Use v0.12.93 only after exact-package Windows One-Click UI/PDF acceptance. If accepted, resume the planned Layout Engine hardening work from the accepted source. Business/pricing remains deferred until Package/Layout reliability is complete.

## Checksums and evidence references

Accepted v0.12.91 Support-LDC session: `LDC-20260929115107-90EFFF`.

Failed v0.12.92 Support-LDC session: `LDC-20260929141847-BCFDA2`  
Failed v0.12.92 Support-LDC ZIP SHA-256: `aff7e5420b3011f31484884093de883cb27aa0e88b3ed96bf948e7a09cb497d5`

v0.12.93 source/handoff/support hashes are generated at packaging/runtime gates and kept separate.
