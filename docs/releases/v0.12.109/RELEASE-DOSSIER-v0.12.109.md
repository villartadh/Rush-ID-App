# Rush ID Maker v0.12.109 - Step 3 Scaling Fixture Workflow-State Hotfix

**Status:** Engineering candidate - Windows acceptance pending  
**Accepted immutable production baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**Production source changes in v0.12.109:** none relative to v0.12.108

## Abstract
v0.12.109 corrects the Step 3 display-scaling fixture after v0.12.108 proved the exact-HWND UI Automation and WGC evidence path but captured Rush ID Maker on Step 1. The prior smoke runner changed panel CSS classes without updating authoritative workflow state. This release routes the fixture through `enterWorkflowStep(3, { allowLocked: true })` and verifies Step 3 before layout measurement or WGC capture.

## Introduction
Windows scaling session `LDC-20261002090119-222301` showed real 100% scaling, exact-HWND UIA, `mode: wgc`, frame discovery, and scale restoration all worked. The remaining failure was fixture preparation.

## Methods
- Preserve real 100/125/150% scaling and restore guardian.
- Preserve exact-HWND Microsoft WinApp UIA and WGC recording/frame evidence.
- Use the application's real Step 3 workflow API.
- Verify `document.body.dataset.workflowStep === "3"` and Step 3 panel current.
- Add `SCALE-109-001`.
- Run preflight, release suite, full regression, protected source, targeted/full LDC, and Windows acceptance.

## Results
Engineering evidence:
- preflight: PASS, 0 required failures;
- v0.12.109 release-specific suite: PASS;
- full historical/current regression: PASS, 142/142 package test groups;
- protected production source: PASS, baseline v0.12.101, 61 unchanged + exactly 2 authorized carried-forward UI files, 0 failures;
- targeted LDC session `LDC-20261002092135-A69E5B`: 61/61 commands PASS, PDF proof pending only because the engineering host is non-Windows;
- full LDC session `LDC-20261002092144-831775`: 62/62 commands PASS, including FULL_REGRESSION PASS.

## Discussion
The fixture now represents authoritative application state instead of a temporary CSS-only presentation. WGC/UIA acceptance criteria are unchanged.

## Acceptance criteria
One-Click all six phases PASS; Display Scaling 100/125/150% PASS with original scale restored; exact-HWND UIA PASS; `mode: wgc` and real frame evidence PASS; primary Step 3 fixture visible/readable/unclipped; production protection remains baseline v0.12.101 with 61 unchanged + exactly 2 authorized carried-forward UI files and 0 failures.

Physical Epson print is not required because production layout/print source is unchanged.

## Roadmap
After acceptance, proceed to Settings/Admin density and operator hierarchy.
