## Current v0.13.6 candidate
Mixed-lighting advisory repair; development checkpoint d92b654 passed hosted Windows seven-photo test (8/8). Exact v0.13.6 engineering and native acceptance pending. See [release dossier](docs/releases/v0.13.6/RELEASE-DOSSIER-v0.13.6.md).

## Current candidate — v0.13.5
The LDC includes a separate **Run 7-Photo AI UAT** control that automatically exercises the seven Advanced AI Phase 1 representative portraits through Step 2 and production YuNet face detection, captures evidence, and fails on classification mismatch. Accepted protected baseline remains v0.12.121. v0.13.5 is not promoted until Windows acceptance passes.

# Rush ID Maker v0.13.4 - Engineering Candidate

Accepted protected baseline: **v0.12.121**. v0.13.3 is **REJECTED / NOT PROMOTED** after representative real-photo AI UAT failed 3 of 7 categories. v0.13.4 hardens only Advanced AI Phase 1 quality detection: exposure-normalized detail, face-region highlight protection, and warm/cool side-light balance. Local engineering is now **PASS**: targeted gate PASS, full historical regression **159/159**, pilot preflight **0 required failures / 5 host advisories**, protected-source verification PASS, and controlled seven-case calibration **7/7 with 10/10 stable repeats per case**. The inspector remains local and advisory-only. Windows One-Click, 100/125/150% exact-HWND/WGC scaling, and the actual Step 2/YuNet seven-case rerun remain mandatory before promotion. Business Layer remains deferred.

# Rush ID Maker v0.13.3 - Engineering Candidate

Accepted protected baseline: **v0.12.121**. v0.13.1 passed Windows technical acceptance and the real-photo normal/sharp AI UAT case, but is **NOT PROMOTED** because the same UAT exposed stale print operator status: raster-preparation telemetry could overwrite `Print task ready`. v0.13.3 fixes only authoritative print-status state coherence and carries AI Photo Quality Inspector thresholds unchanged. Remaining real-photo AI UAT categories are still required. Business Layer remains deferred.

# Rush ID Maker v0.13.1 - Engineering Candidate

Accepted protected baseline: **v0.12.121**. v0.13.0 is **REJECTED / NOT ACCEPTED** because Windows One-Click REGRESSION still executed four direct 0.12-line semver assertions and two stale v0.12.119 baseline/protection assertions. v0.13.1 is a harness-only rollover repair; the proven Advanced AI Phase 1 Photo Quality Inspector product/UI bytes are carried unchanged. Windows acceptance and representative real-photo AI UAT remain pending. Business Layer remains deferred until AI freeze.

# Rush ID Maker v0.13.0 - Engineering Candidate

Accepted protected baseline: **v0.12.121**. v0.13.0 begins **Advanced AI Phase 1** with a local advisory-only Photo Quality Inspector. It evaluates resolution, exposure, contrast, sharpness, face/eye readiness and framing warnings without automatically changing the photo. The accepted manual workflow remains the protected fallback. Windows acceptance is pending.

# Rush ID Maker v0.12.121 - Engineering Candidate

Accepted protected baseline: **v0.12.119**. v0.12.120 is **REJECTED / NOT ACCEPTED** because Windows One-Click UI automation hit an unsupported `assertHidden` plan action, while the v0.12.120 display-scaling session passed all five fixtures at 100/125/150%. v0.12.121 is a harness-only repair that adds explicit standalone hidden-state action support to the Playwright/Electron runner. The proven v0.12.120 App Status UI is carried unchanged. Windows acceptance is pending. After acceptance, freeze the core operator workflow and begin **Advanced AI before the Business Layer**.

# Rush ID Maker v0.12.120 - Engineering Candidate

Accepted protected baseline: **v0.12.119**. v0.12.120 is the final pre-AI core-operator hardening release. It consolidates routine job progress in the right-side workflow rail and app health/support in App Status, with Recent activity collapsed by default. Only `src/index.html`, `src/ui.css`, and `src/diagnostics/monitor.js` are authorized production changes. Windows acceptance is pending. After acceptance, development moves to **Advanced AI before the Business Layer**.

## v0.12.119 — One-Click Live Behavior Contract Version-Independence Hotfix

Engineering candidate cloned from rejected v0.12.118 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.118 scaling passed at 100/125/150 with all four fixtures clean, but One-Click REGRESSION failed because two live product-behavior tests pinned package version 0.12.117. v0.12.119 changes release-control/test-harness wiring only: History/Reprint and Settings/Admin live behavior contracts are package-version independent, while release version/title checks remain dedicated metadata tests. Production bytes are carried forward unchanged. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); full historical regression PASS 152/152. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix

Engineering candidate cloned from rejected v0.12.117 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.117 Windows display scaling passed at 100/125/150%, including the new History/Reprint fixture, but One-Click REGRESSION failed because three live registry entries still executed v0.12.116 tests pinned to accepted baseline v0.12.115. v0.12.118 changes release-control/test-harness wiring only; the v0.12.117 History/Reprint product UI bytes are carried forward unchanged. Exactly three production paths remain authorized relative to v0.12.116: `src/index.html`, `src/ui.css`, and `src/renderer.js`. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); historical regression PASS 151/151. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.117 — History/Reprint Operator Workflow Separation + Return-Customer Hierarchy

Current engineering candidate cloned from **ACCEPTED v0.12.116**. Scope is limited to Step 1 History/Reprint operator separation and return-customer hierarchy. Exactly three production paths are authorized: `src/index.html`, `src/ui.css`, and `src/renderer.js`; history persistence, reprint identity/audit, photo-vault, print/layout/raster/printer-handoff sources remain protected. Windows One-Click and 100/125/150% scaling acceptance are pending. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 authorized UI files); historical regression PASS 150/150. Windows acceptance remains pending.

## v0.12.116 — Settings/Admin Density + Operator Hierarchy

Current engineering candidate cloned from **ACCEPTED v0.12.115**. Scope is limited to Settings/Admin presentation and operator hierarchy. Exactly three production paths are authorized: `src/index.html`, `src/ui.css`, and `src/renderer.js`; print/layout/raster/printer-handoff sources remain protected. Windows One-Click and 100/125/150% scaling acceptance are pending.

## v0.12.115 — One-Click Historical Baseline Registry Rollover Hotfix

Current engineering candidate. v0.12.114 is **REJECTED / NOT ACCEPTED** after Windows One-Click session `LDC-20261004094258-07D357` failed REGRESSION on two stale v0.12.104 live-baseline assertions that expected `0.12.101` after the accepted baseline had correctly moved to `0.12.113`. v0.12.115 repairs only the One-Click registry/historical-boundary wiring. **Zero production `src/` changes are authorized.** Accepted immutable baseline remains **v0.12.113**.

## v0.12.114 — Accepted Baseline Consolidation + Release-State Synchronization

Current engineering candidate. v0.12.113 is now **ACCEPTED / IMMUTABLE** after Windows One-Click `LDC-20261004081017-EF3669` and Display Scaling `LDC-20261004081310-D190DA` independently passed. v0.12.114 synchronizes that accepted state into the protected-baseline pointer, LDC status, automation registry/plan, acceptance records and project handoff metadata. **Zero production `src/` changes are authorized.** Accepted baseline: **v0.12.113**. After v0.12.114 acceptance, the next functional scope is **Settings/Admin density and operator hierarchy**.

## v0.12.113 — Windows Acceptance Harness Packaging + Step 4 Fixture Navigation Hotfix

Current engineering candidate. v0.12.112 is **REJECTED / NOT ACCEPTED** after Windows One-Click session `LDC-20261003230714-C13998` failed REGRESSION because the release registry referenced a non-existent Step 4 test file, while UI automation 29/29 and Print-to-PDF passed. Display-scaling session `LDC-20261003230823-5F3905` then failed at 100% because synthetic photo loading moved authoritative workflow state away from Step 3 and `#quantity` was hidden. v0.12.113 adds a registry file-existence gate and re-enters authoritative Step 3 after photo load before quantity/add. BOOT-112-001 remains preserved. No new production `src/` change is authorized; v0.12.101 remains the accepted immutable baseline.

## v0.12.112 — Windows PowerShell Native Stderr Bootstrap Classification Hotfix

Current engineering candidate. v0.12.111 is NOT ACCEPTED because Windows One-Click startup stopped after a successful first-run `npm install` when Windows PowerShell 5.1 promoted benign npm stderr `notice` output into the catch path under `$ErrorActionPreference = 'Stop'`. v0.12.112 adds `Invoke-NativeLogged`: native stdout/stderr remain logged, but only the native process exit code determines success. Non-zero exit codes still fail closed. The v0.12.111 genuine Step 4 readiness/zero-operator-ERROR fixture contract is carried forward unchanged. Accepted immutable production baseline remains v0.12.101; no new production `src/` change is authorized.

## v0.12.110 — Step 4 Secondary Scaling Fixture Workflow-State Hotfix

Current candidate. Accepted immutable production baseline remains v0.12.101. v0.12.109 is rejected after Windows scaling proved the Step 3 primary fixture clean but showed the secondary Print-readiness fixture remained on authoritative Step 3 because it used CSS-only Step 4 manipulation. v0.12.110 routes the secondary fixture through `enterWorkflowStep(4, { allowLocked: true })` and verifies authoritative Step 4 state before measurement. No new production `src/` change is authorized.

# Rush ID Maker v0.12.109

**Current candidate:** v0.12.109 - Step 3 Scaling Fixture Workflow-State Hotfix  
**Accepted immutable production baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**v0.12.108:** REJECTED / NOT ACCEPTED

v0.12.109 preserves exact-HWND Microsoft WinApp UI Automation, explicit WGC recording, and corrected frame-artifact discovery. It fixes only the Step 3 scaling fixture by routing through the real `enterWorkflowStep(3, { allowLocked: true })` workflow API and verifying authoritative Step 3 state before measurement/capture.

No new production `src/` changes are introduced relative to v0.12.108.
