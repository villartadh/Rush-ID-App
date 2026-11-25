# Rush ID Maker v0.12.120 - Operator Status Consolidation + Diagnostic Monitor De-duplication

**Status:** ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING  
**Accepted protected baseline:** v0.12.119  
**Production source scope:** exactly three authorized App Status presentation files: `src/index.html`, `src/ui.css`, `src/diagnostics/monitor.js`.  
**Next roadmap phase after acceptance:** Advanced AI; Business Layer remains deferred until AI validation/freeze.

## Abstract

v0.12.120 is the final pre-AI core-operator hardening release. The accepted application already provides a right-side workflow rail for normal job progress and a persistent App Status monitor for application health/support. When App Status is expanded, its Recent activity feed can repeat routine job information and consume unnecessary workspace. This release consolidates the information architecture without changing production photo, History/Reprint, Settings/Admin, persistence, layout, raster, print, or printer-handoff behavior. The right rail remains the routine workflow surface; App Status becomes explicitly support-oriented, and Recent activity is collapsed by default while full sanitized technical evidence continues to be retained in the background.

## Introduction

v0.12.119 is the accepted protected baseline after Windows One-Click 81/81 PASS, Playwright/Electron 37/37 PASS, exact 6x4 Print-to-PDF proof, and 100/125/150% display-scaling acceptance across Step 3, Step 4, Settings/Admin, and History/Reprint fixtures. Before beginning Advanced AI, the remaining core UI should have a single clear owner for routine job progress and a separate, low-noise application-health/support surface.

## Methods

- Clone accepted v0.12.119; never edit it in place.
- Hash all 63 accepted production `src/` files into `protected-baseline-v0.12.119.json`.
- Authorize only `src/index.html`, `src/ui.css`, and `src/diagnostics/monitor.js`.
- Add a clear App Status scope note: normal job progress stays in the right-side workflow panel.
- Keep the existing three plain-language status cards and Clear/Copy/Save IDs and behavior.
- Move Recent activity into a collapsed `operatorActivityDetails` support disclosure.
- Preserve the full background sanitized evidence ring buffer and simplified summary export boundary.
- Add **STATUS-120-001**, **SCALE-120-001**, **BASELINE-120-001**, and **PKG-120-001**.
- Extend native Windows scaling with a fifth `operator-status-consolidation` WGC fixture at 100/125/150%.
- Run targeted engineering tests, pilot preflight, protected-source verification, full historical regression, immutable source-manifest freeze, fresh-extraction verification, and Windows acceptance.

## Results

Local engineering validation is complete: the v0.12.120 targeted suite PASS; pilot preflight PASS with 0 required failures and 5 expected non-Windows/runtime advisories; protected-source verification PASS with 63 expected / 63 actual, 60 unchanged, exactly 3 authorized App Status presentation changes, and 0 failures; full historical regression PASS **153/153** package test groups. Exact frozen source-manifest and package checksums are generated after the final non-mutating gate sequence. Windows acceptance remains pending.

## Discussion

The change deliberately avoids combining support telemetry with job workflow. The right-side workflow rail already provides the operator's current step, job facts, and immediate message. App Status should answer a different question: whether the application itself needs attention and what support action is appropriate. Keeping Recent activity collapsed by default reduces duplicated routine status while retaining operator-accessible context when troubleshooting. Raw technical logs, paths, process details, stack traces, and test internals remain excluded from normal operator UI and remain available only through archived evidence/support workflows.

This candidate is intentionally the final core-operator hardening step before Advanced AI. After acceptance, new development should move into a protected local-first AI sequence: AI Photo Quality Inspector, intelligent framing/face positioning, advanced background processing, controlled color/exposure correction, integrated AI Prepare, confidence/operator review, and AI regression/freeze. Pricing, cashier, transaction reporting, and other Business Layer work remain deferred until the AI production workflow is stable.

## Acceptance requirements

Windows One-Click must report SETUP, REGRESSION, UI_AUTOMATION, PDF_PRINT, CLEANUP, and REPORT all PASS. The One-Click journey must verify the App Status scope note, Recent activity collapsed by default, explicit support disclosure expansion, preserved plain-language hierarchy, and preserved summary export boundary.

Display Scaling Test All & Restore must PASS at 100%, 125%, and 150% with DPR 1.00/1.25/1.50, exact-HWND Microsoft WinApp UI Automation, WGC evidence, Step 3 / Step 4 / Settings/Admin / History-Reprint fixtures all clean, the new `operator-status-consolidation` fixture clean, genuine `Ready to print` with Diagnostic Monitor `Ready` and operator ERROR 0 -> 0, and original-scale restoration.

**Physical Epson printing is not required** because production print/layout/raster/printer-handoff sources are unchanged.

## Conclusion and recommendation

v0.12.120 should be promoted only after exact-package Windows evidence passes. Once accepted, freeze the core operator workflow and proceed to the Advanced AI phase before starting the Business Layer.
