# Rush ID Maker v0.12.73
## Launch/Focus Recovery Hotfix + Privacy/Admin Recovery Hardening

### Abstract
Rush ID Maker v0.12.73 corrects a Windows launch-state defect discovered during v0.12.72 operator acceptance. The Local Development Control (LDC) reported that Rush ID Maker was already running even when no usable main application window was visible. Investigation traced the defect to the LDC treating Node's child-process `killed` flag as proof of application liveness. The corrective design moves instance ownership to the Rush ID Maker main process using Electron's single-instance mechanism. Repeated launch requests now start the application when absent or restore, show and focus the existing window. The release preserves the v0.12.72 privacy/admin service-boundary hardening and does not intentionally alter renderer, layout, framing, package or print behavior. Focused tests, the complete historical regression suite, preflight, Targeted Gate and Full Gate all passed in engineering. Native Windows launch/focus behavior remains pending operator acceptance before promotion.

## Introduction
Rush ID Maker is an offline-first desktop workflow for ID-photo processing and 4x6 printing. v0.12.71 is the accepted engineering baseline and v0.12.69 remains the accepted frozen production/UI behavior reference. v0.12.72 introduced privacy/admin service-boundary hardening but was not accepted because Windows testing exposed a false `already running` LDC state.

### Problem
The LDC could retain a child-process reference and report `Rush ID Maker already running` without establishing that a visible, usable Rush ID Maker window existed.

### Objective
Correct launch-state recovery without changing frozen photo, framing, layout, print or operator workflow contracts.

## Methods
The defect was reproduced from the operator video and support session `LDC-20260927063840-10BA58`. Source review identified `appChild && !appChild.killed` as the blocking condition in the LDC launcher. v0.12.73 replaces that model with Electron single-instance ownership in the main application. A second launch request restores and focuses the existing window or recreates it when needed. The LDC always issues a launch-or-focus request. Regression tests were added and the historical suite was rerun.

## Results
Focused v0.12.73 tests passed. All v0.12.72 privacy/admin tests passed. The complete historical suite passed after correcting one historical test that was coupled to a variable name rather than the navigation-security behavior. Pilot preflight passed with zero required failures. Targeted and Full LDC gates passed every automated phase and settled to PENDING HUMAN as designed.

## Discussion
The defect was in development-control lifecycle detection, not the photo/layout/print engines. The new design is stronger because application instance ownership and window recovery belong to the application process rather than an external child-process heuristic. Native Windows behavior still requires human observation because automated source/runtime checks cannot prove that a visible window is focused on the reference machine.

## Conclusion
v0.12.73 is ready for controlled Windows acceptance. v0.12.72 remains superseded and must not be promoted. v0.12.71 remains the accepted engineering rollback until v0.12.73 passes operator acceptance.

## Recommendations
Run the versioned v0.12.73 acceptance checklist, create a sanitized support archive, and promote only after the launch/focus scenarios pass on Windows.
