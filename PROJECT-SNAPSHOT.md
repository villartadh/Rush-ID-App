## Current v0.13.6 candidate
Mixed-lighting advisory repair; development checkpoint d92b654 passed hosted Windows seven-photo test (8/8). Exact v0.13.6 engineering and native acceptance pending. See [release dossier](docs/releases/v0.13.6/RELEASE-DOSSIER-v0.13.6.md).

## v0.13.5 snapshot
- Scope: LDC/test-harness automation only; production `src` unchanged from v0.13.4.
- New operator action: **Run 7-Photo AI UAT**.
- Fixtures: AI-UAT-000 through AI-UAT-006, integrity pinned.
- Live Windows Step 2/YuNet outcome: PENDING.
- Accepted protected baseline: v0.12.121.

# Project Snapshot - Rush ID Maker v0.13.4

- Candidate: **v0.13.4 - Advanced AI Phase 1: Real-Photo Quality Detection Hardening**
- Accepted immutable baseline: **v0.12.121**
- v0.13.3: **REJECTED / NOT PROMOTED** after 3/7 representative AI quality categories false-READY.
- Product scope: Step 2 advisory Photo Quality Inspector only; no automatic correction.
- New detection: normalized detail for blur, face-region overexposure, mixed warm/cool side-light balance.
- Local evidence: targeted gate PASS; pilot preflight 0 required failures / 5 advisories; protected source PASS; full regression 159/159 PASS; controlled UAT 7/7 PASS with 10 stable repeats per case.
- Required next evidence: Windows One-Click, 100/125/150% exact-HWND/WGC scaling, and actual Step 2/YuNet seven-case real-photo rerun.

# Project Snapshot - Rush ID Maker v0.13.3

- Candidate: **v0.13.3 - Advanced AI Phase 1: Print Operator Status State-Coherence Hotfix**
- Accepted protected baseline: **v0.12.121**
- AI Phase 1: technically proven; normal/sharp real-photo UAT PASS; remaining real-photo categories pending.
- v0.13.1: NOT PROMOTED after real-photo UAT exposed print-status coherence defect.
- Scope: print operator-status state coherence only; AI thresholds, photo pixels, layout, raster output, PDF and printer handoff remain unchanged.
- Windows acceptance pending: One-Click + 100/125/150 scaling; AUTO-PRINTSTAT-132 must PASS.

# Rush ID Maker v0.13.1 - Engineering Candidate

Accepted protected baseline: **v0.12.121**. v0.13.0 is **REJECTED / NOT ACCEPTED** because Windows One-Click REGRESSION still executed four direct 0.12-line semver assertions and two stale v0.12.119 baseline/protection assertions. v0.13.1 is a harness-only rollover repair; the proven Advanced AI Phase 1 Photo Quality Inspector product/UI bytes are carried unchanged. Windows acceptance and representative real-photo AI UAT remain pending. Business Layer remains deferred until AI freeze.

# Current Project Snapshot - v0.13.0

State: ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING. Accepted baseline: v0.12.121. Current feature: local advisory-only AI Photo Quality Inspector. Business Layer remains deferred until the Advanced AI subsystem is validated and frozen.

# Current Project Snapshot - v0.12.121

Status: **ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING**. Accepted baseline: **v0.12.119**. v0.12.120 is rejected immutable evidence. Current change is harness-only: explicit Playwright/Electron `assertHidden` support. Product/App Status UI bytes are carried from v0.12.120.

# Project Snapshot - v0.12.120

**Candidate:** v0.12.120 - Operator Status Consolidation + Diagnostic Monitor De-duplication  
**Accepted baseline:** v0.12.119  
**Status:** Engineering candidate; Windows acceptance pending.  
**Production scope:** 63 accepted src files; 60 must remain unchanged; exactly 3 App Status presentation files authorized.  
**Next phase after acceptance:** Advanced AI; Business Layer deferred until AI production freeze.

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

# Project Snapshot - Rush ID Maker v0.12.109

- Candidate: **v0.12.109 - Step 3 Scaling Fixture Workflow-State Hotfix**
- Accepted immutable production baseline: **v0.12.101**
- Rollback/reference: **v0.12.100**
- Production source: no new `src/` changes relative to v0.12.108.
- Cumulative production protection: 61 unchanged + exactly 2 authorized (`src/index.html`, `src/ui.css`).
- Windows acceptance pending: One-Click + Display Scaling Test All & Restore.
