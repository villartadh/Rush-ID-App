# Rush ID Maker v0.12.79 Acceptance Record

**Release:** v0.12.79 - Release Metadata Synchronization + Automatic Test Gate Hardening  
**Acceptance date:** 2026-09-28  
**Reference environment:** Windows, win32/x64  
**Accepted baseline promoted:** v0.12.79  
**Rollback retained:** v0.12.77  
**Frozen UI/physical-print behavior reference:** v0.12.69

## Evidence

Operator evidence session `LDC-20260928083350-BA932A` passed SETUP, REGRESSION, UI_AUTOMATION, CLEANUP and REPORT. The Playwright/Electron journey passed 22/22 mapped steps using Playwright Core 1.63.0 and Electron 44.2.0. Exact v0.12.79 release title/version assertions passed, stale v0.12.76/v0.12.77 release wording was absent from the live UI, isolated automation userData cleanup passed, and operator visual review was approved.

Protected production scope recorded 63 source files: 58 unchanged from the accepted v0.12.77 source, five authorized metadata/automation changes, and zero failures. Framing, layout, print and photo-processing contracts remained frozen.

The sanitized support ZIP `rush-id-maker-v0.12.79-support-LDC-20260928083350-BA932A.zip` had SHA-256 `6bda126b7cabb87215379af214f814a0cfdf95343575892ecb55356ca45f6532`. All 604 manifest-listed files were present with zero SHA-256 mismatches; archive readability/CRC and privacy review passed.

## Decision

**ACCEPTED.** v0.12.79 is the current engineering/product and one-click E2E baseline. v0.12.77 remains the proven rollback. Physical Epson output remains governed by the accepted physical-print reference and is not re-claimed by this metadata-only release.
