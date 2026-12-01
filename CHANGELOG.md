## v0.13.6 — Mixed Lighting Quality Repair (candidate, not promoted)
- Detect bilateral opposing rim lighting without altering photos or weakening existing checks.
- Verify fresh YuNet events, pinned model/fixtures, reference stability and exact package integrity.

## v0.13.5 — Advanced AI Phase 1: Automated Seven-Photo UAT Gate
- Added a separate **Run 7-Photo AI UAT** LDC button.
- Bundled integrity-pinned AI-UAT-000…006 fixtures.
- Added focused Playwright/Electron Step 2 + production YuNet automation, expected READY/REVIEW assertions, original-repeat stability check, per-case screenshots/JSON, and support-archive-compatible reporting.
- Standard One-Click Automatic Test Gate remains separate. Production `src` behavior is unchanged from v0.13.4.
- Status: LOCAL ENGINEERING CANDIDATE / NOT PROMOTED; Windows live UAT and release gates pending.

# v0.13.4 - Advanced AI Phase 1: Real-Photo Quality Detection Hardening

- v0.13.3 remains rejected/not promoted after controlled real-photo AI UAT failed blur, facial overexposure, and mixed-lighting categories.
- Adds exposure-normalized detail (`laplacianVariance / dynamicRange`) so soft portraits cannot pass on absolute edge variance alone.
- Adds detector-aligned face-region luminance and highlight ratios to detect facial overexposure missed by whole-frame statistics.
- Adds left/right facial warm/cool temperature delta plus brightness-side delta for difficult mixed lighting.
- Preserves clear-eyeglasses READY behavior and the previously correct dark/low-resolution review behavior.
- Adds AIQUAL-134-001 permanent regression coverage and archives the v0.13.3 rejection record.
- Local engineering gate PASS: targeted current-release tests PASS, pilot preflight 0 required failures / 5 host advisories, protected-source PASS, full historical regression 159/159 PASS, and controlled seven-case UAT 7/7 PASS with 10 stable repeats per case.
- Accepted protected baseline remains v0.12.121; no print/layout/raster/printer-handoff product changes. Windows One-Click, 100/125/150% exact-HWND/WGC scaling, and actual Step 2/YuNet UAT remain promotion gates.

# v0.13.3 — Advanced AI Phase 1: Print Status Acceptance Harness Coherence Hotfix

- Harness-only hotfix: routes obsolete v0.12.86 operator-status regression through archive-safe evidence.
- AUTO-PRINTSTAT-132 now validates status text/state while App Status remains collapsed; no visibility prerequisite.
- Carries v0.13.2 product/AI bytes unchanged.

# Changelog

## v0.13.1 - Advanced AI Phase 1: One-Click 0.13-Line Registry + Baseline Rollover Hotfix
- Preserves v0.13.0 AI Photo Quality Inspector product/UI bytes unchanged.
- Replaces four hard-coded One-Click 0.12-line semver assertions with archive-safe 0.13-line wrappers.
- Removes stale v0.12.119 live-baseline assertions from the current One-Click registry and restores v0.12.121-aware production protection.
- Adds REG-131-001, BASELINE-131-001 and PKG-131-001.
- v0.13.0 remains rejected immutable evidence; real-photo AI UAT remains required.

## v0.13.0 - Advanced AI Phase 1: Local Photo Quality Inspector Foundation
- Adds local advisory-only quality inspection for resolution, exposure/clipping, contrast, sharpness, face confidence, eye/landmark readiness and framing readiness.
- Adds Step 2 operator summary with collapsed details; no automatic correction.
- Adds sandboxed compute operation and sixth native scaling fixture.
- Protects accepted v0.12.121 manual/photo/layout/print workflows.

# v0.12.120 - Operator Status Consolidation + Diagnostic Monitor De-duplication

- Cloned accepted v0.12.119; exactly three App Status presentation files authorized.
- Right-side workflow rail remains the normal job-progress surface.
- App Status now explicitly owns app health/support guidance.
- Recent activity is collapsed by default as support-only context; full sanitized technical evidence remains background-only.
- Added STATUS-120-001 / SCALE-120-001 / BASELINE-120-001 / PKG-120-001 and a fifth native scaling fixture.
- Next phase after acceptance: Advanced AI; Business Layer deferred until AI freeze.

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

Current candidate. v0.12.111 is not accepted after Windows One-Click startup stopped immediately after a successful `npm install` because Windows PowerShell 5.1 promoted npm's benign stderr `notice` record to a terminating error under `$ErrorActionPreference = 'Stop'`. v0.12.112 logs native stdout/stderr through `Invoke-NativeLogged` and fails only on the native process exit code. No production `src/` file is changed; accepted immutable production baseline remains v0.12.101.

## v0.12.111 — Secondary Print-Readiness Fixture Diagnostic Coherence Hotfix

Current candidate. v0.12.110 is rejected because its secondary Step 4 scaling fixture manufactured visible readiness after production preview logic had correctly logged a missing-photo/layout error. v0.12.111 prepares a genuine isolated photo and 2×2 × 6 package through existing UI actions, enters Print through the normal Continue action, and fails if production-generated readiness is not coherent with operator status or if the fixture creates a new operator ERROR. Accepted immutable production baseline remains v0.12.101; no new production `src/` change is authorized.

## v0.12.110 — Step 4 Secondary Scaling Fixture Workflow-State Hotfix

Current candidate. Accepted immutable production baseline remains v0.12.101. v0.12.109 is rejected after Windows scaling proved the Step 3 primary fixture clean but showed the secondary Print-readiness fixture remained on authoritative Step 3 because it used CSS-only Step 4 manipulation. v0.12.110 routes the secondary fixture through `enterWorkflowStep(4, { allowLocked: true })` and verifies authoritative Step 4 state before measurement. No new production `src/` change is authorized.

# Changelog

## v0.12.109 - Step 3 Scaling Fixture Workflow-State Hotfix

- Replaced direct Step 3 CSS-class manipulation with `window.enterWorkflowStep(3, { allowLocked: true })`.
- Added fail-closed Step 3 state/panel verification before layout measurement.
- Preserved real DPI switching, exact-HWND UIA, WGC recording/frame evidence, and original-scale restoration.
- Added `SCALE-109-001`.
- No new production `src/` changes.

## v0.12.108
Rejected during Windows scaling acceptance because the fixture was restored to Step 1 by authoritative workflow state.
