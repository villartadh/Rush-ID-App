# Rush ID Maker v0.12.115 — One-Click Historical Baseline Registry Rollover Hotfix

**Status:** Engineering candidate / Windows acceptance pending  
**Accepted immutable baseline:** v0.12.113  
**Rejected predecessor:** v0.12.114  
**Production source changes authorized:** 0 (zero production changes)

## Abstract

v0.12.115 is a release-harness-only hotfix opened after the exact Windows v0.12.114 One-Click session `LDC-20261004094258-07D357` failed REGRESSION. The v0.12.114 support archive was intact and its current protected-source verification correctly passed 63/63 files against accepted v0.12.113, but two live registry commands still invoked archived v0.12.104 tests that hard-coded the former baseline v0.12.101. This release separates current acceptance truth from historical evidence without changing production source.

## Introduction

Accepted v0.12.113 remains the product/source and production-behavior baseline. v0.12.114 synchronized that baseline locally, but its Windows One-Click registry bypassed the archive-safe historical wrappers used by the 147/147 local regression suite. As a result, the live gate executed stale assertions and failed even though the current baseline was correct.

## Methods

1. Clone the exact v0.12.114 Source Candidate into a new v0.12.115 working release; never modify v0.12.114 in place.
2. Preserve `protected-baseline-v0.12.113.json` and all 63 production `src/` files byte-for-byte.
3. Replace only the two stale live-registry invocations with current baseline-aware `v0.12.114` tests.
4. Retain the archive-safe v0.12.106 historical wrapper (`HIST-106-114`) in the full historical suite.
5. Add REG-115-001 to fail if stale v0.12.104 live-baseline assertions re-enter the current One-Click registry.
6. Add PKG-115-001 to require every current registry test file to exist.
7. Rerun targeted, preflight, protected-source, historical and fresh-extraction gates before Windows acceptance.

## Results

Engineering validation is clean. REG-115-001 and PKG-115-001 pass, the live registry contains 65 required IDs and 22 existing command files, protected-source verification reports **63/63 accepted v0.12.113 production files unchanged**, **0 authorized production changes**, and **0 failures**. Pilot preflight is **PASS with 0 required failures and 5 expected non-Windows/runtime advisories**. The full historical regression is **148/148 PASS**. The v0.12.114 Windows rejection record and exact failing session are preserved. Windows One-Click and 100/125/150% display-scaling acceptance remain pending on the exact packaged v0.12.115 Source Candidate.

## Discussion

The defect is configuration-management/test-boundary drift, not production behavior. Historical tests may legitimately describe a former accepted baseline, but a current acceptance registry must never execute those historical live-state assumptions as if they still define present truth. The archive-safe wrappers preserve old evidence while current checks follow v0.12.113.

## Conclusion

v0.12.115 is suitable for Windows acceptance only if production protection remains 63/63 unchanged, REG-115-001 and PKG-115-001 pass, the full historical suite passes, package integrity/fresh extraction pass, and the exact Windows One-Click plus display-scaling acceptance gates pass.

## Recommendations

After acceptance, freeze v0.12.115 as the synchronized release-control baseline and open Settings/Admin density and operator hierarchy as a separate functional candidate. Physical Epson printing is not required because production print/layout/raster/printer-handoff bytes are unchanged.
