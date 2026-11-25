# Rejection Record - v0.12.108

**Status:** REJECTED / NOT ACCEPTED  
**Windows scaling session:** `LDC-20261002090119-222301`  
**Support ZIP SHA-256:** `fe7f3140e8d05ee6b688768f57d0598577d857806cd2e3081294dc6e118a57fe`

Verified: ZIP CRC PASS; 23/23 manifest-listed files matched; baseline v0.12.101; 100% scale request/verification PASS; exact-HWND UIA PASS; `mode: wgc`; frame artifacts resolved; original scale restored.

Acceptance blocker: primary fixture `frame-package-preset-management` remained on Step 1. Required Step 3 controls reported not-visible, including `not-visible:quantity` and package-preset controls. Root cause was CSS-only fixture manipulation without changing authoritative workflow state.

Corrective direction: route through `enterWorkflowStep(3, { allowLocked: true })` and verify `body[data-workflow-step="3"]` before measurement/capture.

This was a scaling-fixture workflow-state synchronization defect, not a WGC/UIA failure.
