# Rush ID Maker v0.12.110 — Step 4 Secondary Scaling Fixture Workflow-State Hotfix

**Status:** Engineering candidate — Windows acceptance pending  
**Accepted immutable production baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**Predecessor v0.12.109:** REJECTED / NOT ACCEPTED

## Abstract

v0.12.110 fixes one remaining display-scaling evidence defect. Windows session `LDC-20261002125614-429047` proved the primary Step 3 fixture is authoritative and clean, with exact-HWND UI Automation and WGC frame evidence working. The session failed only because the historical secondary Print-readiness fixture still changed Step 4 by CSS classes rather than by Rush ID Maker's authoritative workflow state. v0.12.110 changes only the LDC scaling smoke so the secondary fixture enters Step 4 through `enterWorkflowStep(4, { allowLocked: true })`, verifies `body[data-workflow-step="4"]`, verifies the Step 4 panel remains current, then measures/captures Print readiness. Production Rush ID Maker source remains protected.

## Introduction

The scaling gate must validate the visible Step 3 UI introduced by the Frame & Package hierarchy release while preserving the accepted historical Print-readiness scaling contract. v0.12.109 corrected the primary Step 3 fixture, but its Windows evidence showed the secondary fixture was still non-authoritative.

## Methods

- Preserve real Windows 100%, 125%, and 150% scaling.
- Preserve exact-HWND Microsoft WinApp UI Automation.
- Preserve explicit `mode: wgc` recording and frame evidence.
- Preserve the v0.12.109 primary Step 3 fixture.
- Replace secondary CSS-only Step 4 switching with `window.enterWorkflowStep(4, { allowLocked: true })`.
- Fail closed unless `document.body.dataset.workflowStep === "4"` and `.workflowStep[data-step="4"]` is current.
- Keep synthetic Print-readiness text/icon values presentation-only after authoritative Step 4 entry.
- Preserve `SCALE-109-001` for authoritative Step 3 primary workflow-state evidence.
- Add `SCALE-110-001` for authoritative Step 4 secondary Print-readiness workflow-state evidence.
- Protect all 63 production source files against v0.12.101 with only the existing two Step 3 UI paths authorized.

## Results

- Preflight: PASS with 0 required failures and 5 expected non-Windows advisories.
- Release-specific v0.12.110 suite: PASS.
- Full historical/current regression: 143/143 package test groups PASS.
- Targeted engineering LDC session `LDC-20261002131433-E67D72`: 62/62 command results PASS; Windows PDF proof remains pending on the non-Windows engineering host.
- Full engineering LDC session `LDC-20261002131442-42899E`: 63/63 command results PASS with FULL_REGRESSION PASS.
- Protected production source: baseline v0.12.101; 63 expected/actual; 61 unchanged; exactly `src/index.html` and `src/ui.css` authorized; 0 failures.


## Discussion

This hotfix does not weaken any Windows-native acceptance requirement. It applies the same workflow-state discipline already proven for Step 3 to the historical Step 4 secondary evidence. The WGC/UI Automation architecture is unchanged.

## Conclusion

Promotion requires the exact v0.12.110 bytes to pass the Windows One-Click gate and the Windows 100/125/150% scaling gate, with both authoritative Step 3 primary evidence and authoritative Step 4 secondary Print-readiness evidence clean.

## Acceptance requirements

- All six One-Click phases PASS.
- `AUTO-RPR-001` PASS.
- `AUTO-PDF-001` PASS.
- 100%, 125%, 150% scaling PASS.
- Original scale restored.
- Exact-HWND WinApp UI Automation PASS.
- WGC recording/frame evidence PASS.
- Primary Step 3 fixture remains clean.
- Secondary Print-readiness fixture is authoritative Step 4 and clean.
- Production protection baseline v0.12.101: 61 unchanged + exactly `src/index.html` and `src/ui.css` authorized; 0 failures.
- Physical Epson print is not required because production layout/print sources are unchanged.

## Roadmap continuity

After this scaling stabilization is accepted, the next documented UI-debt item remains Settings/Admin density and operator hierarchy.
