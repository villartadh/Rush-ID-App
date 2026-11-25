# Rush ID Maker v0.12.121 - One-Click Hidden-State Automation Action Support Hotfix

**Status:** ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING  
**Accepted protected baseline:** v0.12.119  
**Carried product state:** v0.12.120 App Status consolidation UI, unchanged  
**Next phase after acceptance:** Advanced AI before Business Layer

## Abstract

v0.12.120 completed the final pre-AI App Status de-duplication and passed Windows display scaling at 100%, 125%, and 150% with all five fixtures clean. Promotion was blocked only by One-Click UI automation: AUTO-014F used the valid plan action `assertHidden`, but the Playwright/Electron runner did not implement a standalone hidden-state assertion and failed with `Unsupported automation action: assertHidden`. v0.12.121 is a harness-only repair. It adds explicit `assertHidden` support, keeps the v0.12.120 App Status product bytes unchanged, preserves accepted v0.12.119 production protection, and adds a fail-closed regression so plan/runner action vocabulary cannot silently drift.

## Introduction

The accepted production baseline remains v0.12.119. The v0.12.120 Windows scaling session proved the App Status scope note, compact recent-activity disclosure, Step 3, genuine Step 4 readiness, Settings/Admin, History/Reprint, exact DPR, exact-HWND WinApp UI Automation, and WGC evidence. One-Click REGRESSION passed; the automation journey stopped at AUTO-014F because the runner lacked a matching action case. PDF_PRINT then remained blocked because the fail-closed journey never reached its PDF step. This is an acceptance-harness defect rather than a product-layout, print, or PDF defect.

## Methods

- Clone the exact v0.12.120 Source Candidate; never edit v0.12.119 or rejected v0.12.120 in place.
- Keep `tools/ldc/protected-baseline-v0.12.119.json` authoritative for all 63 production files.
- Carry the three already-authorized App Status production files unchanged relative to v0.12.120.
- Add a standalone `assertHidden` switch case to `tools/ldc/automation/playwright-electron-runner.js` using Playwright locator state `hidden` with the existing 7-second fail-closed timeout.
- Preserve AUTO-014F in the automation plan; do not weaken it to a different assertion.
- Add **AUTOACT-121-001**, **BASELINE-121-001**, and **PKG-121-001**.
- Archive v0.12.120 rejection evidence through HIST-120-121.
- Run targeted tests, pilot preflight, protected-source verification, full historical regression, immutable manifest freeze, fresh-extraction verification, and Windows acceptance.

## Results

Local engineering validation is complete: the v0.12.121 targeted suite PASS; pilot preflight PASS with 0 required failures and 5 expected non-Windows/runtime advisories; protected-source verification PASS with 63 expected / 63 actual, 60 unchanged, exactly 3 carried-forward authorized App Status presentation files, and 0 failures; full historical regression PASS **154/154** package test groups. Final immutable source-manifest and archive checksums are generated after the exact-byte rerun and fresh-extraction gate. Windows acceptance remains pending.

## Discussion

The repair deliberately changes the runner instead of weakening the plan. `assertHidden` is a normal state assertion distinct from click-and-hide or keypress-and-hide actions. The plan is therefore the correct source of acceptance intent; the runner must support the action vocabulary it is asked to execute. This release also adds a regression that checks the runner contains the standalone action and that AUTO-014F continues to use it.

The proven App Status product UI is not redesigned. Normal job progress stays in the right-side workflow rail; App Status remains the app-health/support surface; Recent activity remains collapsed by default; full sanitized technical evidence stays in archived support workflows.

## Acceptance requirements

Windows One-Click must report SETUP, REGRESSION, UI_AUTOMATION, PDF_PRINT, CLEANUP, and REPORT all PASS. AUTO-014F must PASS as a real standalone hidden-state assertion, AUTO-014G must explicitly open Recent activity, the remaining automation/PDF steps must run rather than be blocked, and Print-to-PDF must retain the exact 6x4 proof.

Display Scaling Test All & Restore must PASS at 100%, 125%, and 150% with DPR 1.00/1.25/1.50, exact-HWND WinApp UI Automation, WGC evidence, Step 3 / genuine Step 4 / Settings/Admin / History-Reprint / Operator Status fixtures all clean, App Status Ready with operator ERROR 0 -> 0, and original-scale restoration.

**Physical Epson printing is not required** because production print/layout/raster/printer-handoff sources are unchanged.

## Conclusion and recommendation

Promote v0.12.121 only after exact-package Windows evidence passes. After promotion, freeze the core operator workflow and begin the Advanced AI phase before the Business Layer.
