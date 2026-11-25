# Rush ID Maker v0.12.119 - One-Click Live Behavior Contract Version-Independence Hotfix

**Status:** ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING  
**Accepted protected baseline:** v0.12.116  
**Candidate lineage:** v0.12.118 rejected -> v0.12.119 harness-only hotfix  
**Production source scope:** no new production `src/` changes; the same three History/Reprint presentation files remain authorized relative to accepted v0.12.116.

## Abstract

v0.12.119 repairs a recurring One-Click acceptance-harness rollover defect. v0.12.118 Windows scaling passed at 100%, 125% and 150%, but One-Click REGRESSION failed because two live product-behavior tests still asserted package version 0.12.117. This release separates release identity from product behavior: History/Reprint and Settings/Admin live behavior tests are package-version independent, while version/title synchronization remains in dedicated release-specific metadata tests. Print, layout, raster and printer-handoff behavior are unchanged.

## Introduction

v0.12.116 is the accepted protected baseline. The History/Reprint operator separation introduced in v0.12.117 and carried through v0.12.118 is visually and functionally proven by Windows scaling evidence, but v0.12.118 was not promotable because its One-Click registry executed two version-pinned behavior tests. The defect was in acceptance harness semantics, not the application workflow.

## Methods

- Preserve all production application bytes from v0.12.118.
- Keep accepted v0.12.116 production protection: 63 files total, 60 unchanged and exactly 3 authorized presentation changes (`src/index.html`, `src/ui.css`, `src/renderer.js`).
- Add `tests/live-history-reprint-behavior.test.js` and `tests/live-settings-admin-behavior.test.js`; neither may inspect package version or release title.
- Add **REG-119-001** to fail closed if release-version-pinned History/Reprint or Settings/Admin behavior tests return to the live One-Click registry.
- Add **BASELINE-119-001** and **PKG-119-001**.
- Preserve v0.12.118 as rejected immutable evidence through an archive-safe historical wrapper.
- Preserve all four Windows scaling fixtures: Step 3, genuine Step 4 readiness, Settings/Admin, and History/Reprint.
- Run targeted engineering tests, pilot preflight, protected-source verification, full historical regression, final source-manifest freeze, fresh-extraction verification, then Windows acceptance.

## Results

Local engineering validation is complete: targeted v0.12.119 suite PASS; pilot preflight PASS with 0 required failures and 5 expected non-Windows/runtime advisories; protected-source verification PASS with 60 unchanged accepted-baseline files, exactly 3 carried-forward authorized UI files, and 0 failures; full historical regression PASS 152/152 package test groups. Evidence is recorded in `docs/releases/v0.12.119/evidence/`.

The required release-specific contracts **REG-119-001**, **BASELINE-119-001**, and **PKG-119-001** all PASS. Promotion remains blocked until the exact packaged candidate passes Windows One-Click and 100%/125%/150% Display Scaling Test All & Restore.

## Discussion

The corrective design treats product-behavior contracts and release-identity contracts as separate concerns. Product-behavior tests should survive package version rollover when product bytes are intentionally unchanged; release metadata tests should remain version-specific. This prevents the same acceptance failure class from recurring in the next release.

The History/Reprint and Settings/Admin product UI from v0.12.118 is intentionally unchanged. The accepted v0.12.116 production baseline remains authoritative for protected-source verification.

## Acceptance requirements

Windows One-Click must report SETUP, REGRESSION, UI_AUTOMATION, PDF_PRINT, CLEANUP and REPORT all PASS. The current live registry must execute version-independent History/Reprint and Settings/Admin behavior contracts.

Display Scaling Test All & Restore must PASS at 100%, 125% and 150% with exact DPR 1.00/1.25/1.50, exact-HWND Microsoft WinApp UI Automation, WGC evidence, all four fixture issue counts equal to zero, genuine `Ready to print` plus Diagnostic Monitor `Ready`, operator ERROR count 0 -> 0, and original-scale restoration.

**Physical Epson printing is not required** because production print/layout/raster/printer-handoff source is unchanged.

## Conclusion

v0.12.119 is a release-harness correction designed to make live behavior validation durable across version changes. It must remain an engineering candidate until exact-package Windows evidence passes.
