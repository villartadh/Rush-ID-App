# Current handoff — 2026-12-22

Accepted immutable production release: [v0.13.6](https://github.com/villartadh/Rush-ID-App/releases/tag/v0.13.6), exact source aa83823d538a0181d9f05f205c6d2f6f6c5f8968. [Acceptance record #1](https://github.com/villartadh/Rush-ID-App/issues/1) records owner attestation and promotion; historical candidate dossier is preserved unchanged. v0.12.121 remains protected; v0.13.5 was not promoted.

Current Business engineering checkpoint: 2d9760f5e6f8699fc1b07fc2dace5fddcbe00e56. [CI run 50460457520](https://github.com/villartadh/Rush-ID-App/actions/runs/50460457520) has seven successful jobs. This is hosted engineering evidence, not operator acceptance. Root package remains v0.13.6; generated pilot is v0.14.0. [Issue #2](https://github.com/villartadh/Rush-ID-App/issues/2) is the live exit-criteria tracker.

Installer preservation: the exact [Windows setup artifact](https://github.com/villartadh/Rush-ID-App/actions/runs/50460457520/artifacts/17299050770) was downloaded, independently checksum-verified and archived in the owner's persistent file library in the preceding development session (stored-copy rehash pending). Outer SHA-256: `366906e0a8e45e609429a358cf48685a609504b98c9504e1d135a7187dea9584`. Artifact metadata and seven successful CI jobs rechecked on 2026-12-22. No private archive locator is published here.

Next: verify clean Windows without developer tooling, operator photo-to-order and native export, retention and rollback, and applicable physical print acceptance. Do not repeat accepted baseline gates without a relevant change. No production promotion for v0.14.0 yet. Historical entries below are not current instructions; current owner direction and issues #1/#2 supersede them.

---

## v0.13.5 handoff
Use the dedicated **Run 7-Photo AI UAT** LDC button to run the representative Advanced AI suite automatically. Do not mark the release promoted from local contract tests alone; actual Windows Step 2/YuNet execution plus the standard Windows/scaling gates remain mandatory.

# Rush ID Maker v0.13.4 - Engineering Candidate

Accepted baseline: **v0.12.121**. v0.13.3 is rejected/not promoted because real-photo UAT exposed false READY for blur, facial overexposure, and mixed warm/cool lighting. v0.13.4 changes only the existing Advanced AI Phase-1 quality analysis/presentation surface and preserves advisory-only/no-auto-correction semantics. Local gate is complete: targeted PASS, preflight 0 required failures / 5 advisories, protected source PASS, historical regression 159/159 PASS, controlled UAT 7/7 with 10 stable repeats per case. **Do not promote yet**: Windows One-Click, 100/125/150% scaling, and actual Step 2/YuNet seven-case rerun remain mandatory.

# Rush ID Maker v0.13.3 - Engineering Candidate

Accepted baseline: **v0.12.121**. v0.13.1 technical Windows acceptance and normal/sharp AI UAT passed, but promotion was held after real-photo UAT exposed stale print status. v0.13.3 fixes only print operator-status state coherence. Remaining AI UAT: blurred, dark/gloomy, overexposed, low-resolution, glasses, difficult/mixed lighting.

# Rush ID Maker v0.13.1 - Engineering Candidate

Accepted protected baseline: **v0.12.121**. v0.13.0 is **REJECTED / NOT ACCEPTED** because Windows One-Click REGRESSION still executed four direct 0.12-line semver assertions and two stale v0.12.119 baseline/protection assertions. v0.13.1 is a harness-only rollover repair; the proven Advanced AI Phase 1 Photo Quality Inspector product/UI bytes are carried unchanged. Windows acceptance and representative real-photo AI UAT remain pending. Business Layer remains deferred until AI freeze.

# Handoff Snapshot - v0.13.0

Current candidate: **v0.13.0 - Advanced AI Phase 1: Local Photo Quality Inspector Foundation**. Accepted baseline: **v0.12.121**. Preserve the manual workflow as fallback; do not introduce automatic correction in Phase 1.

# Handoff Snapshot - v0.12.121

Current candidate: **v0.12.121 - One-Click Hidden-State Automation Action Support Hotfix**. Accepted baseline: **v0.12.119**. v0.12.120 is rejected after AUTO-014F failed with `Unsupported automation action: assertHidden`; its scaling evidence is fully green and its App Status UI is carried forward unchanged.

# Handoff Snapshot - v0.12.120

Current candidate: **v0.12.120 - Operator Status Consolidation + Diagnostic Monitor De-duplication**. Accepted protected baseline: **v0.12.119**. Scope is App Status de-duplication only. Recent activity is support-only and collapsed by default; full background technical evidence remains retained. The next product phase after acceptance is Advanced AI, before Business Layer work.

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

# Rush ID Maker Handoff Snapshot - v0.12.109

Candidate: **v0.12.109 - Step 3 Scaling Fixture Workflow-State Hotfix**

Accepted baseline: **v0.12.101**  
Rollback/reference: **v0.12.100**

v0.12.108 is rejected after scaling session `LDC-20261002090119-222301`: WGC/UIA/frame capture succeeded, but Rush ID Maker remained on Step 1 and Step 3 controls measured not-visible. v0.12.109 fixes only LDC fixture routing through authoritative workflow state.
