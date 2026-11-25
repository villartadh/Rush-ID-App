# Rush ID Maker v0.12.117 - Release Dossier

## Title
History/Reprint Operator Workflow Separation + Return-Customer Hierarchy

## Abstract
This candidate separates the Step 1 returning-customer History/Reprint workflow from routine new-job details while preserving the accepted reprint identity, audit, persistence, photo-vault, print, layout, raster and printer-handoff contracts. The user-facing change clarifies that Use Customer starts a new job using saved details only, while Reprint restores saved assets into a new protected reprint working identity that must be reviewed in Step 3. Windows acceptance remains pending.

## Introduction
Accepted v0.12.116 improved Settings/Admin hierarchy. The next operator-friction point is Step 1, where History/Reprint is functionally separate but visually too similar to optional new-job metadata. v0.12.117 makes the returning-customer lane explicit without changing underlying history or reprint domain behavior.

## Methods
- Clone accepted v0.12.116; never edit the accepted baseline in place.
- Authorize exactly three production paths: `src/index.html`, `src/ui.css`, `src/renderer.js`.
- Preserve all existing history/reprint data attributes and event handlers.
- Add HISTORYUI-117-001 for operator hierarchy and action separation.
- Add SCALE-117-001 for native 100/125/150% WGC evidence using `history-reprint-operator-separation`.
- Preserve existing Step 3, Step 4 and Settings/Admin scaling fixtures.
- Run targeted tests, pilot preflight, protected-source verification, full historical regression, source-manifest freeze and fresh-extraction verification.

## Results
Local engineering gates are complete: the v0.12.117 targeted suite passed; pilot preflight passed with 0 required failures and 5 expected non-Windows/runtime advisories; protected-source verification passed with 60 unchanged accepted files, exactly 3 authorized UI changes and 0 failures; and the full historical regression passed 150/150 package test groups. Windows One-Click and Display Scaling evidence are still required before promotion.

## Discussion
The design separates workflow intent rather than adding business features. `Use Customer` remains a new-job action. `Reprint` remains a protected reprint workflow that creates a new working identity and routes through Step 3. Export/Delete remain secondary data-management actions. No CRM, pricing, cashier or reporting scope is added.

## Conclusion
v0.12.117 is an engineering candidate until Windows evidence proves One-Click all-phase PASS and 100/125/150% scaling PASS for all four fixtures, including the new History/Reprint operator-separation fixture.

## Acceptance requirements
- One-Click SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS.
- Display Scaling Test All & Restore at 100/125/150% with DPR 1/1.25/1.5.
- exact-HWND Microsoft WinApp UI Automation and WGC evidence.
- Step 3, Step 4, Settings/Admin and History/Reprint fixture issue counts all zero.
- Original scale restoration PASS.
- Physical Epson printing is not required because print/layout/raster/printer-handoff code is unchanged.
