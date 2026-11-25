# Rush ID Maker v0.12.118 - Release Dossier

## Title
One-Click Live-Baseline Registry Rollover Hotfix

## Abstract
v0.12.118 is a harness-only recovery candidate after v0.12.117 Windows scaling passed but the One-Click REGRESSION phase failed because three live registry commands still invoked v0.12.116 tests that pinned the previously accepted baseline v0.12.115. The accepted baseline is correctly v0.12.116. This release carries the v0.12.117 History/Reprint product UI forward unchanged and repairs only current-vs-historical baseline test wiring. Windows acceptance remains pending.

## Introduction
v0.12.117 introduced the History/Reprint Operator Workflow Separation + Return-Customer Hierarchy. Its display-scaling session passed at 100%, 125%, and 150%, including the new History/Reprint fixture. The One-Click gate did not pass because historical v0.12.116 live-baseline tests were still called by the current registry after the accepted baseline had moved to v0.12.116.

## Methods
- Preserve ACCEPTED v0.12.116 as the immutable baseline.
- Carry the v0.12.117 History/Reprint UI bytes forward unchanged.
- Keep exactly three production paths authorized relative to v0.12.116: `src/index.html`, `src/ui.css`, `src/renderer.js`.
- Add REG-118-001 to forbid stale v0.12.116 live-baseline/protection tests in the current One-Click registry.
- Add BASELINE-118-001 and PKG-118-001 for current accepted-baseline truth and registry file existence.
- Preserve v0.12.117 as immutable rejection evidence through HIST-117-118.
- Preserve all four native display-scaling fixtures: Step 3, genuine Step 4 readiness, Settings/Admin, and History/Reprint.
- Run targeted tests, pilot preflight, protected-source verification, full historical regression, source-manifest freeze, and fresh-extraction verification.

## Results
Local engineering validation is complete: the v0.12.118 targeted suite passed; pilot preflight passed with 0 required failures and 5 expected non-Windows/runtime advisories; protected-source verification passed with 60 unchanged accepted files, exactly 3 carried-forward authorized UI changes and 0 failures; and the full historical regression passed 151/151 package test groups. Windows v0.12.117 evidence separately proved the carried-forward product UI passes 100/125/150% scaling, exact-HWND WinApp UI Automation, WGC capture, all four fixture issue counts at zero, genuine Step 4 Ready status with zero new operator ERROR rows, and original-scale restoration. Exact v0.12.118 Windows acceptance remains pending.

## Discussion
The defect is release-harness scope leakage: archived tests designed to prove v0.12.116 against then-current baseline v0.12.115 were reused as live acceptance tests after the baseline correctly changed to v0.12.116. v0.12.118 separates archived evidence from current acceptance truth. No History/Reprint domain logic, print engine, layout engine, raster generation, or printer-handoff behavior is changed.

## Conclusion
v0.12.118 remains an engineering candidate until exact packaged Windows One-Click and Display Scaling evidence passes. The product-level History/Reprint change from v0.12.117 is preserved, but v0.12.117 itself remains rejected because its One-Click REGRESSION phase failed.

## Acceptance requirements
- One-Click SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS.
- Current registry uses v0.12.116-aware live baseline/protection tests; stale v0.12.116 tests pinned to v0.12.115 are absent.
- Display Scaling Test All & Restore at 100/125/150% with DPR 1/1.25/1.5.
- exact-HWND Microsoft WinApp UI Automation and WGC evidence.
- Step 3, Step 4, Settings/Admin and History/Reprint fixture issue counts all zero.
- Original scale restoration PASS.
- Physical Epson printing is not required because print/layout/raster/printer-handoff code is unchanged.
