# Rush ID Maker v0.12.109 — Rejection Record

**Status:** REJECTED / NOT ACCEPTED  
**Windows scaling session:** `LDC-20261002125614-429047`  
**Support ZIP SHA-256:** `d9e314b2005a8efefd5d4dd07a101c383f2e0863c16e4fde7dafd4d71f18c9ca`

## Verified positives

- Support ZIP CRC passed.
- Support manifest listed 23 evidence files; all 23 independently matched byte size and SHA-256.
- Baseline metadata was `0.12.101`.
- 100% Windows scale request and DPI verification passed.
- Exact-HWND WinApp UI Automation passed for LDC and Rush ID Maker.
- WinApp WGC recording and real frame evidence passed.
- Primary `frame-package-preset-management` Step 3 layout evidence passed with zero issues.
- Primary Step 3 controls were visible and authoritative workflow state was Step 3.
- Original Windows scale restoration passed.

## Acceptance blocker

The secondary historical `print-readiness-ready-state` fixture still changed Step 4 by directly manipulating `.workflowStep` CSS classes. The application's authoritative workflow state remained Step 3, so the secondary Print-readiness controls measured as not visible:

- `not-visible:printReadinessPanel`
- `not-visible:printReadyIcon`
- `not-visible:printSummary`
- `not-visible:printValidation`

This is a scaling-fixture workflow-state synchronization defect, not a WGC, DPI, UI Automation, print-engine, or production UI failure.

## Required successor behavior

The secondary fixture must use `enterWorkflowStep(4, { allowLocked: true })`, verify `body[data-workflow-step="4"]`, verify the Step 4 panel remains current, and only then measure/capture Print-readiness evidence.
