# Rush ID Maker v0.13.1 - Advanced AI Phase 1: One-Click 0.13-Line Registry + Baseline Rollover Hotfix

**Status:** ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE + REAL-PHOTO UAT PENDING  
**Accepted protected baseline:** v0.12.121  
**Rejected predecessor:** v0.13.0

## Abstract

v0.13.1 repairs the Windows One-Click acceptance wiring discovered in v0.13.0 while preserving the Advanced AI Phase 1 product implementation unchanged. v0.13.0 scaling proved the local Photo Quality Inspector at 100%, 125% and 150% with six fixtures clean, but One-Click REGRESSION failed because four direct historical 0.12.x semver assertions rejected 0.13.0 and two stale live-baseline commands still expected v0.12.119. This hotfix makes the One-Click runner use archive-safe 0.13-line wrappers and current v0.12.121 baseline/protection contracts. The AI remains local and advisory-only; the accepted manual workflow remains the fallback. Business Layer remains deferred until AI production freeze.

## Introduction

The accepted protected baseline is v0.12.121. Advanced AI Phase 1 adds a local Photo Quality Inspector that evaluates resolution, exposure/clipping, contrast, sharpness, face/eye readiness and framing signals without changing the photo automatically. v0.13.0 Windows scaling proved the feature presentation, but release promotion was blocked by One-Click regression wiring rather than product behavior.

## Methods

The v0.13.0 source candidate was cloned into v0.13.1. Production AI/photo UI bytes were not changed. The One-Click hard-coded v0.12.69, v0.12.70, v0.12.72 privacy/admin and v0.12.78 Playwright tests were redirected to their existing archive-safe 0.13-line wrappers. The live registry removed stale v0.12.121 baseline-promotion and v0.12.119 protection assertions and uses current v0.12.121-aware contracts. REG-131-001 guards this separation. BASELINE-131-001 and PKG-131-001 verify accepted-baseline and package registry integrity. AIQUAL-130-001, AIQUAL-130-002 and SCALE-130-001 remain mandatory feature contracts.

## Results

Engineering results: targeted v0.13.1 suite PASS; pilot preflight PASS with 0 required failures and 5 expected host advisories; protected production source PASS with 58 unchanged files + six authorized AI Phase 1 paths + 0 failures; full historical regression PASS 156/156 package groups. The live registry contains 92 required IDs / 41 command files.

## Discussion

This release does not relax AI or core-product gates. v0.13.0 remains REJECTED / NOT ACCEPTED as immutable evidence. Its proven scaling evidence is retained, while v0.13.1 must independently pass exact-package Windows One-Click and 100% / 125% / 150% scaling. The AI inspector remains advisory-only and the accepted manual workflow is the protected fallback.

## Promotion gates

- One-Click SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS.
- 100% / 125% / 150% exact DPR, exact-HWND WinApp UI Automation and WGC PASS.
- Six fixtures issue count 0, including AI Photo Quality Inspector.
- Genuine Step 4 Ready + App Status Ready + operator ERROR 0 -> 0.
- Representative real-photo UAT: sharp, blurred, dark/gloomy, bright/overexposed, low-resolution, glasses and difficult/mixed lighting.
- AI thresholds are not production-stable until representative real-photo UAT is reviewed.
- Physical Epson printing is not required because layout/raster/print/printer-handoff production files are unchanged.
- Business Layer remains deferred until Advanced AI is validated and frozen.
