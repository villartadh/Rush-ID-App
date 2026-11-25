# Rush ID Maker v0.12.114 — Accepted Baseline Consolidation + Release-State Synchronization

**Status:** Engineering candidate / Windows acceptance pending  
**Accepted immutable baseline:** v0.12.113  
**Immediate rollback/reference:** v0.12.113  
**Older accepted rollback/history:** v0.12.101  
**Production source changes authorized:** 0 (zero production changes)

## Abstract

v0.12.114 is a post-acceptance synchronization release created after v0.12.113 passed the exact Windows One-Click and 100/125/150% display-scaling gates. The accepted v0.12.113 package necessarily contains pre-acceptance metadata that still names v0.12.101 as the active protected baseline and describes v0.12.113 as pending. This release records the verified v0.12.113 acceptance evidence, hashes all 63 accepted production `src/` files into a new immutable baseline manifest, redirects LDC protection and display-scaling baseline discovery to v0.12.113, and synchronizes package/LDC/test/handoff/roadmap documentation. No production `src/` change is permitted.

## Introduction

The non-destructive release discipline requires acceptance truth to be synchronized before new functional development begins. v0.12.113 passed Windows One-Click session `LDC-20261004081017-EF3669`: all six phases passed, 67/67 registered command results passed, the Playwright/Electron journey passed 29/29, and the exact 6×4 Print-to-PDF proof passed. Display-scaling session `LDC-20261004081310-D190DA` then passed 100%, 125% and 150% with DPR 1.00/1.25/1.50, exact-HWND Microsoft WinApp UI Automation, WGC evidence, zero layout issues in both fixtures, genuine Step 4 readiness, Diagnostic Monitor `Ready`, zero new operator ERROR rows, and original-scale restoration.

## Methods

1. Clone the exact accepted v0.12.113 Source Candidate SHA-256 `78081b889e157e2353f92e3ea1cc72cf0f9f4c5fdc06f6b168081a0d31e64f78` into a new v0.12.114 working tree.
2. Generate `tools/ldc/protected-baseline-v0.12.113.json` from all 63 accepted production source files.
3. Set `allowedChanges` to an empty list and use v0.12.113 as both accepted source and production-behavior baseline.
4. Add `docs/acceptance/ACCEPTANCE-RECORD-v0.12.113.md` from the independently audited One-Click and scaling support evidence.
5. Synchronize package, LDC baseline display, protected-source pointer, automation plan/registry, preflight, full-regression wiring, root snapshots, roadmap and handoff metadata.
6. Preserve BOOT-112-001, PKG-113-001, SCALE-113-001, SCALE-111-001, History/Reprint, layout/print, diagnostic, privacy/security and exact-HWND/WGC contracts unchanged.
7. Add `BASELINE-114-001`, `PKG-114-001`, and `SCALE-114-001` regression coverage and rerun current/historical gates.

## Results

Engineering validation is clean. `BASELINE-114-001`, `PKG-114-001`, and `SCALE-114-001` pass. Protected-source verification reports **63/63 accepted v0.12.113 production files unchanged**, **0 authorized production changes**, and **0 failures**. Pilot preflight is PASS with **0 required failures** and **5 expected non-Windows/runtime advisories**. The full historical regression is **147/147 PASS**. The normal Windows One-Click UI/PDF journey and 100/125/150% scaling gate remain required on the exact packaged candidate because v0.12.114 changes the live protected-baseline pointer and operator release-state metadata.

## Discussion

This release intentionally adds no product capability. Its purpose is configuration-management correctness: future functional work must protect the exact bytes that were actually accepted on Windows. v0.12.101 remains useful as an older rollback/history baseline, but it is no longer the current baseline after v0.12.113 promotion. v0.12.111 and v0.12.112 remain rejected immutable evidence.

The next functional scope after v0.12.114 acceptance is **Settings/Admin density and operator hierarchy**, as already recorded in the project roadmap. That work must begin in a new versioned candidate cloned from the accepted synchronized baseline.

## Conclusion

v0.12.114 is suitable for promotion only if all 63 production source files remain identical to accepted v0.12.113, release-specific and full historical regression pass, package integrity passes, and exact Windows One-Click plus display-scaling acceptance evidence passes.

## Recommendations

After v0.12.114 acceptance, freeze it as the synchronized release-control baseline and open the Settings/Admin density and operator hierarchy change as a separate functional candidate. A new physical Epson print is not required for v0.12.114 because production print/layout/raster/printer-handoff source is unchanged.
