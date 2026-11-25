# Operator Diagnostics Contract

## v0.12.82 operator contract

Rush ID Maker uses two operator-facing status surfaces and one background evidence layer.

### Rush ID Maker App Status
The application shows plain-language **Current status**, **What is happening**, and **What you should do**. Copy/Save default to the readable operator summary. Clearing visible status never erases background technical evidence.

### LDC Test status
The Local Development Control shows plain-language **Current status**, **What is running**, **Result**, **Progress**, **What you should do**, and recent readable activity. The normal LDC view does not render raw command stdout/stderr, command strings, paths, process IDs, stack traces, hashes, raw JSON, Playwright internals or correlation metadata.

### Background technical evidence
Sanitized technical evidence continues to be captured for test reports, session evidence and support archives. Raw engineering detail is background-only by default. Visual evidence requires separate pixel review before support-archive inclusion.

The simplification of the operator surfaces must never reduce evidence integrity, session correlation, privacy redaction, cleanup verification or support-archive completeness.

## v0.12.83 display-scaling acceptance control

The LDC adds a separate operator-facing Windows Display Scaling section for Test 100%, Test 125%, Test 150%, Test All & Restore, cancellation, and Restore Original Scale. The normal panel shows only current/original scale, progress, result, and recovery guidance. Windows Settings UI Automation details, controller output, DPI/DPR measurements, and per-scale layout metrics remain evidence-layer data. Original-scale restoration is mandatory even when a target test fails or is canceled.


## v0.12.84 scaling-controller hotfix

The scaling control UI is unchanged. The background Windows adapter now discovers Settings through the UI Automation desktop root/focused window instead of depending on a process main-window handle. Restore status is also truthful: an unchanged original scale is reported as already restored rather than as a failed restore request. Technical acquisition details remain in support evidence, not the normal operator panel.
