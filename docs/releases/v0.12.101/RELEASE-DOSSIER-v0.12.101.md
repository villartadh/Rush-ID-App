# Rush ID Maker v0.12.101 - Accepted Baseline Promotion + Release-State Synchronization

**Status:** Engineering candidate  
**Accepted immutable baseline:** v0.12.100  
**Immediate rollback/reference:** v0.12.97  
**Production source changes authorized:** 0 (zero production changes)

## Abstract

v0.12.101 is a release-control synchronization release created after Windows evidence accepted v0.12.100. The accepted v0.12.100 source package still contained pre-acceptance metadata that identified v0.12.97 as the active baseline and described v0.12.100 as pending acceptance. This release promotes the exact v0.12.100 production bytes into a new protected baseline manifest, records the final v0.12.100 acceptance evidence, updates LDC/session baseline defaults and rollback metadata, and adds release-specific regression coverage. No production `src/` change is permitted. Acceptance therefore depends on 63/63 source hashes remaining identical to v0.12.100, full historical regression, package-integrity verification, and the normal Windows UI/PDF evidence gate.

## Introduction

The non-destructive release discipline requires accepted state to be synchronized before opening new functional scope. v0.12.100 passed Windows session `LDC-20261001051025-2EAAB1`, including all six phases, 55/55 command results, 29/29 Playwright steps, History/Reprint isolation and exact 6x4 Print-to-PDF proof. Its candidate package, however, necessarily predates that acceptance decision and still contains candidate-era baseline wording. Leaving that metadata stale would cause future candidates to protect v0.12.97 rather than the newly accepted v0.12.100 bytes.

## Methods

1. Clone the exact accepted v0.12.100 Source Candidate SHA-256 `d3ae29de2623157ea9d8a08f45c1a5c63755375afa828e81ec34d8e38871e75a` into a separate v0.12.101 working tree.
2. Generate `tools/ldc/protected-baseline-v0.12.100.json` from all 63 accepted production source files.
3. Set `allowedChanges` to an empty list and use v0.12.100 as both accepted source and production-behavior baseline.
4. Add `docs/acceptance/ACCEPTANCE-RECORD-v0.12.100.md` from the independently verified Windows support evidence.
5. Synchronize package, LDC, session, automation-plan, registry, preflight, manifest, handoff, roadmap and documentation metadata.
6. Preserve the accepted History/Reprint, layout, print, privacy, launcher and diagnostic behavior without production edits.
7. Run release-specific tests, complete historical regression, source protection, package-integrity checks and the standard six-phase Windows acceptance gate.

## Results

Engineering validation completed successfully on the non-Windows host.

- `BASELINE-101-001`: PASS; accepted v0.12.100 promotion is internally consistent.
- Protected source: PASS - 63 unchanged / 0 authorized production changes / 0 failures against accepted v0.12.100.
- Registry-derived required IDs: 39.
- Preflight: PASS with 0 required failures; 4 expected non-Windows dependency/model advisories.
- Full historical regression: PASS - 134/134 package test groups.
- Targeted LDC session `LDC-20261001061620-CFAB30`: 54/54 command results PASS; SETUP/REGRESSION/UI_AUTOMATION/CLEANUP/REPORT PASS; live PDF proof remains pending because Windows printToPDF is unavailable on this host.
- Full LDC session `LDC-20261001061622-74C17B`: 55/55 command results PASS; SETUP/REGRESSION/FULL_REGRESSION/CLEANUP/REPORT PASS; native UI_AUTOMATION/PDF_PRINT are NOT APPLICABLE on the non-Windows engineering host.
- Windows acceptance remains required on the exact candidate and must complete SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT with no required failure or block.

## Discussion

This release deliberately does not add product capability. The value is release-state correctness: future work can safely compare against the exact v0.12.100 bytes that were actually accepted on Windows. The rejected v0.12.98 and v0.12.99 candidates remain historical evidence only and cannot become rollback or protected baselines. A new physical Epson print is not required for v0.12.101 because production UI, layout, raster, print-engine and printer-handoff source bytes remain unchanged.

## Conclusion

v0.12.101 is suitable for promotion only if metadata synchronization is complete, all production source remains byte-identical to accepted v0.12.100, historical/current tests pass, and exact candidate Windows UI/PDF evidence passes.

## Recommendations

After v0.12.101 acceptance, use it as the synchronized source baseline for the next functional candidate. Keep v0.12.100 as immediate rollback for metadata-only release recovery, and retain v0.12.97 as the older device-sensitive layout/print reference.
