# Rush ID Maker v0.13.5 — Advanced AI Phase 1: Automated Seven-Photo UAT Gate

**Status:** LOCAL ENGINEERING CANDIDATE / NOT PROMOTED  
**Accepted protected baseline:** v0.12.121 (immutable)  
**Parent candidate:** v0.13.4 — Real-Photo Quality Detection Hardening

## Abstract
v0.13.5 adds a dedicated operator control, **Run 7-Photo AI UAT**, so the representative Advanced AI Phase 1 photo suite no longer has to be loaded manually one image at a time. The focused gate bundles integrity-pinned UAT fixtures, drives the real Step 2 workflow with Playwright/Electron, invokes production YuNet face detection, checks the Photo Quality Inspector READY/REVIEW result, records per-case evidence, repeats the original reference for stability, and integrates the result with normal LDC evidence/support-archive handling. Production photo, framing, layout, history/reprint, raster, PDF, and printing source are unchanged from v0.13.4. Windows execution remains mandatory before promotion.

## Introduction
### Problem
The v0.13.4 promotion gate requires seven representative portraits: Original, Soft/Blurred, Dark/Gloomy, Bright/Overexposed, Low Resolution, Glasses, and Difficult/Mixed Lighting. Manual loading is slow and makes repeatability/evidence collection operator-dependent.

### Objective
Provide a separate button that automatically exercises AI-UAT-000 through AI-UAT-006 while preserving the standard One-Click Automatic Test Gate and the advisory-only character of Advanced AI Phase 1.

### Scope
This release changes LDC/test-harness code and bundled test assets only. The accepted protected baseline remains v0.12.121 and production `src` retains exactly the seven previously authorized Advanced AI/diagnostic differences inherited from v0.13.4.

## Related Requirements / RRL
The implementation follows the established project acceptance discipline: immutable accepted baseline, versioned candidates, test-ID registry, integrity-pinned fixtures, deterministic evidence, actual UI workflow execution rather than synthetic-only checks, and separation of machine gates from human visual review.

## Methodology
The LDC now exposes a separate **Run 7-Photo AI UAT** button. The focused runner verifies each fixture SHA-256 before use, opens the photo through the production file input, enters Step 2, invokes the production YuNet face detector, reads the AI Photo Quality Inspector state, checks expected status and required issue text, and captures a screenshot for each run. AI-UAT-000 runs twice and must remain materially stable. AI-UAT-005 must remain READY so clear eyewear is not rejected merely because glasses are present.

Expected matrix:

| Case | Portrait | Expected |
|---|---|---|
| AI-UAT-000 | Original / Reference | READY, repeated twice |
| AI-UAT-001 | Soft / Blurred | REVIEW |
| AI-UAT-002 | Dark / Gloomy | REVIEW |
| AI-UAT-003 | Bright / Overexposed | REVIEW |
| AI-UAT-004 | Low Resolution | REVIEW |
| AI-UAT-005 | Glasses / Clear Eyewear | READY |
| AI-UAT-006 | Difficult / Mixed Lighting | REVIEW |

## Results
Local contract validation confirms the seven fixtures, fixture hashes, focused plan, button/IPC wiring, Step 2/YuNet automation action, repeatability rule, complete-all-cases failure collection, evidence report path, and support-archive-compatible focused gate are present. Pilot preflight passed with 0 required failures and 5 expected non-Windows advisories. All 160 package test groups were verified in segmented local execution after the monolithic runner exceeded the host tool timeout at 136/160; the remaining 24/24 groups passed independently. The standard Automatic Test Gate remains separate and unchanged in purpose.

The local non-Windows host cannot prove actual Electron/YuNet Windows execution. Therefore the live seven-photo result is intentionally **PENDING** and v0.13.5 is **NOT PROMOTED**.

## Discussion
A separate UAT button is preferred over silently adding the seven portraits to every standard Automatic Test Gate run. It keeps routine regression time predictable, makes the AI acceptance purpose explicit to operators, and allows the seven-photo suite to be rerun whenever AI thresholds change. Its evidence is still stored in the same LDC session/support-archive discipline.

The Difficult / Mixed Lighting photo is particularly important. If the actual v0.13.5 Windows run returns READY rather than REVIEW, the focused gate must fail and expose the remaining calibration gap; the harness must not relax the expected result to manufacture a pass.

## Conclusion
v0.13.5 provides the requested automatic seven-photo UAT workflow through a dedicated button without changing production image or print behavior. It is ready for Windows validation but is not eligible for promotion until the focused real Step 2/YuNet run and the release-level Windows gates pass.

## Recommendations
Run **Run 7-Photo AI UAT** first on the Windows acceptance machine. Review the seven per-case screenshots and machine report. Then run the standard Automatic Test Gate and the required 100%/125%/150% exact-HWND/WGC scaling suite. If AI-UAT-006 or any other expected classification fails, keep the candidate rejected and calibrate the detector in a subsequent narrowly scoped version rather than weakening the test.
