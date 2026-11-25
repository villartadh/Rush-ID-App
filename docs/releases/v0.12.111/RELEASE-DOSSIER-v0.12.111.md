# Rush ID Maker v0.12.111 — Secondary Print-Readiness Fixture Diagnostic Coherence Hotfix

**Status:** Engineering candidate — Windows acceptance pending  
**Accepted immutable production baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**Predecessor v0.12.110:** REJECTED / NOT ACCEPTED

## Abstract

v0.12.111 corrects the evidence-validity defect found during independent review of v0.12.110. The previous secondary scaling fixture entered Step 4 without a printable job, causing production preview logic to log an error, then overwrote visible Print-readiness DOM to appear ready. v0.12.111 changes only the LDC scaling runner: it loads an isolated synthetic PNG through the existing HTML file-input change path, creates a normal 2 × 2 inch × 6 package through the existing Add UI, uses the normal Continue to Print action, and accepts Step 4 only when production preview/validation generate one ready 4 × 6 sheet with no new operator ERROR diagnostic. No production `src/` change is introduced.

## Introduction

Scaling evidence must prove both geometry and semantic application state. A screenshot cannot be accepted as `Ready` when the operator-facing Diagnostic Monitor records an error caused by the fixture itself.

## Methods

- Preserve real Windows 100%, 125%, and 150% scaling.
- Preserve exact-HWND Microsoft WinApp UI Automation and WGC frame capture.
- Preserve the primary Step 3 `frame-package-preset-management` fixture.
- Create a temporary 16 × 16 PNG inside isolated test userData.
- Load it through `#file` using Playwright `setInputFiles`, exercising the existing renderer file-input change path.
- Set quantity to 6 and use the existing `#add` package action; require six photos and one sheet.
- Use the existing `#step3Continue` action to reach Step 4.
- Do not overwrite `printSummary`, `printValidation`, or `printReadyIcon`.
- Require production-generated `Ready to print · 1 sheet(s).`, an authoritative final-raster summary, visible real preview image, operator badge `Ready`, and no new `.severity-ERROR` operator rows.
- Preserve v0.12.101 protected production source and existing authorized UI differences only.

## Results

Local engineering validation passed. Pilot preflight reported **PASS with 0 required failures and 5 advisories** attributable to the non-Windows/runtime environment. The release-specific v0.12.111 suite passed, the protected-production-source contract passed with **61 baseline files unchanged + exactly 2 pre-existing authorized UI differences and 0 failures**, and the full historical regression passed **144/144 package test groups**. The first full-regression attempt is intentionally preserved because it exposed a historical test-harness rollover defect in v0.12.110 metadata assertions; the rollover was corrected without removing the historical `SCALE-110-001` behavior regression.

These results are engineering evidence only. This host did **not** produce or claim the required native Windows One-Click, Print-to-PDF, exact-HWND UI Automation, WGC, or 100%/125%/150% OS-scaling acceptance for v0.12.111. Those gates remain pending and must run against the exact packaged candidate bytes.

## Discussion

The change repairs test-fixture truthfulness instead of hiding or clearing diagnostics. Production PrintEngine, LayoutEngine, raster generation, printer handoff, and Diagnostic Monitor behavior are unchanged.

## Conclusion

Promotion requires the exact v0.12.111 bytes to pass the Windows One-Click gate and the Windows 100/125/150% scaling gate with coherent production-generated Step 4 readiness and zero fixture-created operator errors.

## Acceptance requirements

- All six One-Click phases PASS.
- `AUTO-RPR-001` PASS.
- `AUTO-PDF-001` PASS.
- 100%, 125%, and 150% scaling PASS.
- Original scale restored.
- Exact-HWND WinApp UI Automation PASS.
- WGC recording/frame evidence PASS.
- Primary Step 3 fixture remains clean.
- Secondary Step 4 readiness is production-generated, not DOM-forced.
- Operator status is `Ready` and fixture preparation adds zero operator ERROR rows.
- Production protection baseline v0.12.101 remains 61 unchanged + exactly `src/index.html` and `src/ui.css` authorized; 0 failures.
- Physical Epson print is not required because production layout/print sources are unchanged.

## Roadmap continuity

After scaling stabilization is accepted, the next documented UI-debt item remains Settings/Admin density and operator hierarchy.
