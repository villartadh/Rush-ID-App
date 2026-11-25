# Rush ID Maker v0.13.3 - Advanced AI Phase 1: Print Status Acceptance Harness Coherence Hotfix

**Status:** ENGINEERING CANDIDATE - Windows acceptance + remaining real-photo AI UAT pending.

## Abstract
v0.13.3 carries the proven Advanced AI Phase 1 product and v0.13.2 print-status product logic unchanged. Windows One-Click evidence for v0.13.2 showed two acceptance-harness defects: a direct archived v0.12.86 operator-status test and AUTO-PRINTSTAT-132 incorrectly requiring the hidden App Status title to be visible. This hotfix corrects only the acceptance harness.

## Introduction
The accepted protected baseline remains **v0.12.121**. Advanced AI Phase 1 remains **advisory-only**: it evaluates image quality locally and does not alter the photo automatically. Business Layer work remains deferred until the AI workflow is validated and frozen.

## Methods
- Route v0.12.86 operator-status history through its archive-safe wrapper.
- Keep the v0.13.2 Preparing -> Ready -> raster-telemetry product contract unchanged.
- Remove only the visibility prerequisite from AUTO-PRINTSTAT-132 so state can be validated while App Status remains intentionally collapsed.
- Preserve exact-HWND/WGC six-fixture Windows scaling acceptance.
- Preserve accepted v0.12.121 production protection.

Traceability: **AIQUAL-130-001**, **AIQUAL-130-002**, **SCALE-130-001**, **REG-131-001**, **PRINTSTAT-132-001**, **HARNESS-133-001**, **BASELINE-133-001**, **PKG-133-001**. Historical compatibility also preserves the v0.13.2 rejection record.

## Results
Local engineering results: targeted suite PASS; pilot preflight PASS with 0 required failures and 5 expected non-Windows advisories; protected-source PASS with 57 unchanged + 7 authorized paths + 0 failures; full historical regression PASS 158/158 package groups.

## Discussion
The hotfix does not weaken operator-status semantics. It makes the acceptance test independent of whether the App Status panel is visually expanded. The final assertion remains `Print task ready` / `Ready` after later support-only raster telemetry. The AI quality thresholds remain unchanged and still require remaining real-photo UAT.

## Promotion gates
Windows One-Click must pass SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT. AUTO-PRINTSTAT-132 must execute the full sequence and PASS. Display Scaling Test All & Restore must pass 100/125/150 with all six fixtures clean. Remaining real-photo UAT categories are blurred, dark/gloomy, overexposed, low-resolution, glasses, and difficult/mixed lighting.

**Physical Epson printing is not required** because layout/raster/PrintEngine/printer-handoff production logic is unchanged.
