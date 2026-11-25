# Rush ID Maker v0.12.91 Release Dossier

## Release identity and status

**Release:** v0.12.91  
**Title:** Accepted Baseline Promotion + Release Metadata Synchronization  
**State:** Engineering candidate - metadata/promotion synchronization only  
**Accepted baseline:** v0.12.90  
**Rollback baseline:** v0.12.84  
**Frozen UI / physical-print reference:** v0.12.69

Formal accepted evidence: `docs/acceptance/ACCEPTANCE-RECORD-v0.12.90.md`.

## Executive summary

v0.12.90 passed native Windows foreground-visible 100%/125%/150% scaling acceptance in session `LDC-20260929105129-B86157` and is now the accepted source/product baseline. The support archive SHA-256 is `9122ca5cacb0f0f819c042b3bcc47c8095e7c55fc039614190a210db5a868267`. The accepted source ZIP SHA-256 is `eaa3d9d2e90c7b50e0a2863ecdbc8458122ce1b23682c7b132f658ae056fc30e`.

v0.12.91 synchronizes that post-acceptance state without altering production behavior. All 63 production `src/` files are protected byte-for-byte against accepted v0.12.90 and **zero production changes are authorized**.

## Scope and protected contracts

In scope:
- formalize v0.12.90 acceptance with exact Windows session, support hash and screen-recording hash;
- set v0.12.90 as current accepted baseline and v0.12.84 as rollback;
- create `protected-baseline-v0.12.90.json` from exact accepted production bytes;
- synchronize LDC, session/gate defaults, plan, preflight, package metadata, manifests and documentation;
- add regressions against stale baseline/release wiring;
- regenerate source manifest, checksums, source ZIP, handoff and dossier.

Out of scope:
- any `src/` production change;
- photo processing, background removal, framing, package/layout, raster generation, printing, History/Reprint, backups, privacy behavior or application-data restore;
- changes to the accepted Windows scaling/foreground controller;
- physical Epson or USB-camera validation.

Protected production contract: **63/63 production files must exactly match accepted v0.12.90; authorized production changes = 0.**

## Problem statement and root cause

The v0.12.90 source artifact was frozen before the later human/native acceptance decision. Its immutable current-state metadata therefore still identifies v0.12.84 as accepted and v0.12.80 as rollback. Continuing feature development from those stale baseline fields would make source protection, LDC reports and handoff metadata compare against the wrong accepted release. This is a release-state synchronization issue, not an application defect.

## Methods / implementation

1. Preserve accepted v0.12.90 source and evidence unchanged.
2. Clone v0.12.90 into v0.12.91.
3. Create `ACCEPTANCE-RECORD-v0.12.90.md` using support session `LDC-20260929105129-B86157`, support ZIP hash, screen-recording hash and native per-scale results.
4. Generate `protected-baseline-v0.12.90.json` from all 63 accepted production files.
5. Point protected-source verification and LDC session/gate baseline defaults to v0.12.90.
6. Set rollback metadata to v0.12.84 while retaining v0.12.69 as frozen UI/physical-print reference.
7. Add v0.12.91 baseline-sync, source-protection, version-wiring, UI, documentation and packaging regressions.
8. Run focused tests, preflight, complete historical regression, LDC gates, package integrity and fresh extraction.

## Installation, update, and rollback

- Keep accepted v0.12.90 intact.
- Extract v0.12.91 to a separate folder.
- Launch `START-RUSH-ID-MAKER.bat`.
- LDC must show **Candidate v0.12.91**, **Accepted baseline v0.12.90**, **Rollback v0.12.84**.
- If exact-package validation fails, return to intact v0.12.90. No data migration is introduced.

## Operator manual

For Windows acceptance of v0.12.91:
1. Confirm candidate/baseline/rollback labels.
2. Run **Run One-Click Automatic Test**.
3. Require UI automation and exact 6x4 Print-to-PDF proof to complete successfully.
4. Review captured visual evidence for readability/private pixels.
5. Create Support Archive and return it for final audit.
6. Do **not** repeat the 100%/125%/150% scaling cycle unless a new visible/scaling defect is observed; v0.12.91 changes no visible UI or scaling-controller behavior.

## Testing strategy and actual results

Engineering validation layers:
- v0.12.90 acceptance-evidence integrity/reference;
- v0.12.91 accepted-baseline synchronization;
- exact v0.12.90 production-source protection;
- bootstrap/preflight/plan/dossier version synchronization;
- current LDC UI contract;
- documentation hierarchy/packaging;
- complete historical `npm test`;
- pilot/LDC preflight;
- LDC targeted/full gates;
- fresh-extraction byte/hash verification;
- Windows One-Click Automatic Test on exact package.

Native v0.12.90 acceptance evidence: 100%, 125% and 150% Windows scale PASS; LDC and Rush ID Maker exact foreground HWND PASS at every target; app DPR 1.00/1.25/1.50 PASS; layout issues 0; Settings not obstructing evidence; original 100% restore PASS; six screenshots operator-reviewed; support privacy PASS.

Engineering host results for v0.12.91 before packaging:
- focused v0.12.91 tests: PASS;
- pilot/LDC preflight: PASS, 0 required failures, 4 expected non-Windows runtime/model advisories;
- complete historical regression through v0.12.91: PASS after stabilizing obsolete historical live-baseline assertions;
- targeted LDC session `LDC-20260929112008-345FAC`: SETUP/REGRESSION/UI_AUTOMATION-contract/CLEANUP/REPORT PASS; PDF proof pending Windows; OS scaling NOT APPLICABLE;
- full LDC session `LDC-20260929112017-D6EE25`: SETUP/REGRESSION/FULL_REGRESSION/CLEANUP/REPORT PASS; native UI_AUTOMATION/PDF_PRINT correctly NOT APPLICABLE on this non-Windows host; OS scaling NOT APPLICABLE;
- production-source protection: 63/63 v0.12.90 production files unchanged, 0 authorized production changes.

## Automatic Test Gate and Print-to-PDF evidence

v0.12.91 reuses the established Playwright/Electron journey and exact 6x4 Print-to-PDF proof. Print geometry is unchanged. A Windows One-Click run remains required because release/version metadata changed. Native display scaling is not repeated because application UI and the accepted scaling controller are unchanged.

## Acceptance and remaining operator checks

Promotion of v0.12.91 requires:
- engineering/source/package gates PASS;
- exact-package Windows One-Click UI automation PASS;
- exact 6x4 Print-to-PDF PASS;
- LDC visibly reports accepted baseline v0.12.90 and rollback v0.12.84;
- visual/privacy review and support archive integrity PASS.

No physical Epson/USB-camera or repeated 100%/125%/150% test is required for this metadata-only release.

## Privacy, diagnostics, and evidence handling

Operator-facing status remains plain language. Full sanitized logs/hashes stay in archived evidence. Support archives require privacy scanning and operator visual review before captured visuals are included. No customer data or customer photos are added to release artifacts.

## Known issues and limitations

- Application-data Restore remains intentionally disabled pending a separately accepted restore release.
- Print-to-PDF does not prove physical Epson output.
- Physical Epson + USB-camera validation remains a separate higher-level hardware gate when device-sensitive behavior changes.

## Recovery and support

Operational rollback is v0.12.90 while v0.12.91 is a candidate. v0.12.84 remains the immediate historical accepted rollback artifact after v0.12.91 promotion. Preserve failed/superseded v0.12.85-v0.12.89 candidates and their support evidence for diagnosis.

## Traceability

| Requirement | Implementation | Automated evidence | Native/operator evidence |
| --- | --- | --- | --- |
| PROMO91-01 Record v0.12.90 acceptance | acceptance record + current manifests | baseline-sync test | `LDC-20260929105129-B86157` + screen recording |
| PROMO91-02 Protect accepted source | `protected-baseline-v0.12.90.json` | 63/63 exact-hash test | source/package audit |
| PROMO91-03 Synchronize LDC baseline | LDC/session/gate metadata | LDC UI + baseline-sync tests | Windows LDC label check |
| PROMO91-04 Preserve production behavior | zero `src/` changes | full regression + source protection | Windows One-Click |
| PROMO91-05 Preserve accepted scaling proof | unchanged controller + acceptance record | historical scaling tests | accepted v0.12.90 native evidence |

## IMRAD technical report

### Introduction
Accepted-baseline identity is part of release integrity. Once v0.12.90 passed foreground-visible Windows scaling acceptance, all future source-protection, LDC and handoff records needed to identify it consistently as the accepted source.

### Methods
The accepted v0.12.90 artifact was preserved unchanged and cloned. Native acceptance evidence was formalized, exact production hashes were regenerated from v0.12.90, baseline/rollback fields were synchronized, and dedicated regressions were added before packaging.

### Results
The definitive v0.12.90 native evidence is `LDC-20260929105129-B86157`: 100%/125%/150% scale verification PASS; exact LDC and Rush ID Maker foreground verification PASS; DPR 1.00/1.25/1.50 PASS; layout issues 0; Settings unobstructed during evidence capture; restore original 100% PASS; six visual files operator-approved; support privacy/integrity PASS.

### Discussion
Separating baseline promotion from new feature work prevents stale accepted-source metadata from contaminating future source-protection and gate reports. The release intentionally makes no production behavior change and therefore does not repeat already accepted native scaling evidence.

## Conclusions and recommendations

Use v0.12.90 as accepted source/product baseline and v0.12.84 as rollback. Accept v0.12.91 only after its exact Windows One-Click UI/PDF and support-archive audit. Open the next feature scope only from the synchronized accepted line.

## Checksums and evidence references

Accepted v0.12.90 Support-LDC ZIP SHA-256: `9122ca5cacb0f0f819c042b3bcc47c8095e7c55fc039614190a210db5a868267`  
Accepted v0.12.90 source ZIP SHA-256: `eaa3d9d2e90c7b50e0a2863ecdbc8458122ce1b23682c7b132f658ae056fc30e`  
Operator screen recording SHA-256: `b8403f76e8325f3600dff5380a7f60eabddcf7b4cb813988e707061b65386e61`  
Session: `LDC-20260929105129-B86157`

v0.12.91 source/handoff/support hashes are generated at packaging/runtime gates and kept separate.
