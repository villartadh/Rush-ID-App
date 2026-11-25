# Rush ID Maker v0.12.85 Release Dossier

## Release identity and status

**Release:** v0.12.85  
**Title:** Accepted Baseline Promotion + Release Metadata Synchronization  
**State:** Engineering candidate - metadata/promotion synchronization only  
**Accepted baseline:** v0.12.84  
**Rollback baseline:** v0.12.80  
**Frozen UI / physical-print reference:** v0.12.69

This dossier is the authoritative current release record. The formal v0.12.84 acceptance record is `docs/acceptance/ACCEPTANCE-RECORD-v0.12.84.md`.

## Executive summary

v0.12.84 passed its native Windows 100%/125%/150% display-scaling gate in session `LDC-20260929051339-860AA6` and is now accepted. The v0.12.84 source artifact was intentionally frozen before that human/native acceptance, so its embedded current-state metadata still called v0.12.84 a candidate and v0.12.80 the accepted baseline. v0.12.85 resolves that state mismatch without altering production behavior.

v0.12.85 updates release-control metadata, LDC baseline display, source-protection baseline, documentation, test plans and regression guards. All 63 accepted v0.12.84 production `src/` files are protected byte-for-byte and **no production changes are authorized**.

## Scope and protected contracts

In scope:
- record v0.12.84 acceptance using the exact Windows support session and archive hash;
- change current accepted baseline references from v0.12.80 to v0.12.84;
- change rollback references to v0.12.80;
- create `protected-baseline-v0.12.84.json` from exact accepted production bytes;
- update the LDC operator status to show v0.12.84 as accepted;
- add v0.12.85 regressions that reject stale baseline metadata;
- regenerate current source manifest, checksums, source ZIP, handoff and dossier.

Out of scope:
- photo processing, background removal, framing, package/layout, raster generation, printing, History/Reprint, backups, privacy behavior, customer data, and application-data restore;
- changes to the accepted display-scaling controller;
- physical Epson or USB-camera validation.

Protected production contract: **63/63 `src/` files must exactly match accepted v0.12.84; authorized production changes = 0.**

## Problem statement and root cause

The successful native Windows acceptance occurred after the v0.12.84 source artifact was packaged. Therefore immutable v0.12.84 source documents correctly preserved their pre-acceptance state, but continuing directly from those bytes would expose stale operational metadata: accepted baseline v0.12.80, rollback v0.12.79, and candidate v0.12.84. The issue is release-state synchronization, not application behavior.

## Methods / implementation

1. Preserve the accepted v0.12.84 source ZIP unchanged.
2. Clone v0.12.84 into v0.12.85.
3. Record `LDC-20260929051339-860AA6` and `5782906136dda54aaa6c403c5869e76d56b2b3d2cd7e0f666e79bf656c4043c8` in a formal acceptance record.
4. Generate a new accepted-source manifest from all v0.12.84 `src/` files.
5. Point the LDC protected-contract checker at `protected-baseline-v0.12.84.json`.
6. Update candidate/baseline/rollback metadata across package, LDC, manifests, release docs and test plan.
7. Add regression guards for promotion consistency and zero production drift.
8. Run focused tests, preflight, full historical regression, LDC gates, package integrity and fresh extraction.

## Installation, update, and rollback

- Keep accepted v0.12.84 intact.
- Extract v0.12.85 to a separate folder.
- Launch with `START-RUSH-ID-MAKER.bat`.
- LDC should show **Candidate v0.12.85**, **Accepted baseline v0.12.84**, **Rollback v0.12.80**.
- If v0.12.85 metadata/runtime validation fails, return to intact v0.12.84. No data migration is introduced by this release.

## Operator manual

For Windows acceptance of v0.12.85:
1. Open the LDC and confirm accepted baseline is v0.12.84.
2. Run **Run One-Click Automatic Test**.
3. Confirm UI/PDF gate completion and no stale release metadata.
4. A repeat 100%/125%/150% scaling cycle is **not required** because v0.12.85 does not change application or scaling-controller layout/behavior; the accepted v0.12.84 native scaling evidence is retained.
5. Create a Support Archive and return it for final metadata-release acceptance.

## Testing strategy and actual results

Engineering host results before packaging:
- focused/preflight v0.12.85 checks: PASS;
- pilot/LDC preflight: PASS, 0 required failures, 4 non-Windows advisories;
- complete historical `npm test` through v0.12.85: PASS;
- LDC targeted session `LDC-20260929053725-D4E46D`: SETUP/REGRESSION/UI_AUTOMATION-contract/CLEANUP/REPORT PASS; PDF proof pending Windows;
- LDC full session `LDC-20260929053727-73E6CE`: SETUP/REGRESSION/FULL_REGRESSION/CLEANUP/REPORT PASS; native UI/PDF correctly NOT APPLICABLE on this non-Windows host;
- accepted-source protection: 63/63 v0.12.84 production files unchanged, 0 authorized production changes.

Engineering validation layers:
- v0.12.84 acceptance evidence integrity/reference: required;
- v0.12.85 acceptance-baseline synchronization regression: required;
- exact v0.12.84 production-source protection: required;
- current LDC UI contract: required;
- documentation hierarchy/packaging: required;
- complete historical `npm test`: required;
- pilot/LDC preflight: required;
- LDC targeted/full gates: required;
- fresh-extraction byte/hash verification: required;
- Windows One-Click Automatic Test: pending native operator run at candidate packaging time.

## Automatic Test Gate and Print-to-PDF evidence

v0.12.85 reuses the established Playwright/Electron one-click journey and exact 6x4 Print-to-PDF proof. Print geometry is unchanged. The native display-scaling controller remains present but is not a repeated acceptance requirement for this metadata-only release.

## Acceptance and remaining operator checks

Promotion of v0.12.85 requires:
- all source/regression/package gates PASS;
- Windows one-click UI/PDF gate PASS on the exact package;
- LDC visibly reports accepted baseline v0.12.84 and rollback v0.12.80;
- support archive privacy/integrity PASS.

No physical Epson or USB-camera test is required because no related production code changes.

## Privacy, diagnostics, and evidence handling

The operator-facing LDC remains plain language. Full sanitized logs/hashes remain in evidence archives. Support archives continue to require privacy scanning and operator visual review before visual evidence inclusion. No user data or customer photos are added to release artifacts.

## Known issues and limitations

- Application-data Restore remains disabled pending a separately scoped accepted restore release.
- Print-to-PDF does not prove physical printer output.
- Physical Epson + USB-camera validation remains a future higher-level hardware gate.
- Windows Settings UI Automation remains an external OS accessibility surface; v0.12.84 is the accepted implementation as of this baseline.

## Recovery and support

Operational rollback is v0.12.84. v0.12.80 is retained as the prior accepted rollback line and v0.12.69 as frozen UI/physical-print reference. Preserve failed/superseded candidates and support evidence for diagnosis.

## Traceability

| Requirement | Implementation | Automated evidence | Native/operator evidence |
| --- | --- | --- | --- |
| PROMO-01 Record v0.12.84 acceptance | acceptance record + current manifests | v0.12.85 baseline-sync test | `LDC-20260929051339-860AA6` |
| PROMO-02 Protect accepted source | `protected-baseline-v0.12.84.json` | scoped production test | source/package hash audit |
| PROMO-03 Synchronize LDC baseline | `tools/ldc/main.cjs` | LDC UI contract | Windows LDC status check |
| PROMO-04 Preserve production behavior | no `src/` changes | 63/63 exact-hash test + full regression | one-click UI/PDF |
| PROMO-05 Preserve scaling acceptance | unchanged v0.12.84 controller | historical v0.12.83/v0.12.84 tests | accepted 100/125/150 evidence |

## IMRAD technical report

### Introduction
Release state is part of system integrity. After v0.12.84 passed its native scaling gate, future candidates needed to identify that version consistently as the accepted source rather than continuing with pre-acceptance labels.

### Methods
The accepted source was cloned non-destructively. Native acceptance evidence was recorded, accepted-source hashes were regenerated from v0.12.84, LDC/release metadata were synchronized, and dedicated regressions were added before packaging.

### Results
The definitive native v0.12.84 evidence is support session `LDC-20260929051339-860AA6`: 100%, 125%, and 150% Windows scale verification PASS; app/LDC DPR 1.00/1.25/1.50 PASS; layout issues 0; restore original 100% PASS; six visual files approved for support inclusion; support privacy PASS. v0.12.85 engineering results are recorded by its own current gate artifacts.

### Discussion
This housekeeping release deliberately separates baseline promotion from feature development. Doing so prevents future source-protection and LDC reports from comparing against obsolete v0.12.80 state, while avoiding any unnecessary production-code change.

## Conclusions and recommendations

Use v0.12.84 as the accepted source baseline and v0.12.80 as rollback. Accept v0.12.85 only after its exact Windows one-click gate confirms synchronized runtime metadata. Open the next product-feature scope only from the resulting accepted line.

## Checksums and evidence references

Accepted v0.12.84 Windows support archive: exact basename is recorded in `docs/acceptance/ACCEPTANCE-RECORD-v0.12.84.md`.  
SHA-256: `5782906136dda54aaa6c403c5869e76d56b2b3d2cd7e0f666e79bf656c4043c8`  
Session: `LDC-20260929051339-860AA6`

v0.12.85 source/handoff/support hashes are generated at packaging/runtime gates and must be kept separate.
