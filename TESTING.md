## Active acceptance matrix — 2026-12-05

Use exact candidate SHA for new evidence. Historical identity assertions remain pinned to accepted aa83823d538a0181d9f05f205c6d2f6f6c5f8968; candidate regression and runtime/package gates use the actual candidate. [CI 47046150929](https://github.com/villartadh/Rush-ID-App/actions/runs/47046150929) reports six successful jobs; detailed counts and native acceptance require artifact verification. Require actual Step 2 YuNet statuses READY, REVIEW, REVIEW, REVIEW, REVIEW, READY, REVIEW, standard One-Click, exact HWND/WGC 100/125/150 with original scale restoration, protected source and sanitized evidence. Owner visual/seven-photo/physical output acceptance recorded 2026-12-02; repeat physical Epson proof only for changed print contracts. Installer fresh install, upgrade/data preservation, rollback/recovery and security/usability remain production gates. Historical instructions below are retained, not active queue; see HANDOFF_SNAPSHOT.md.

---

## Current v0.13.6 candidate
Mixed-lighting advisory repair; development checkpoint d92b654 passed hosted Windows seven-photo test (8/8). Exact v0.13.6 engineering and native acceptance pending. See [release dossier](docs/releases/v0.13.6/RELEASE-DOSSIER-v0.13.6.md).

## v0.13.5 Seven-Photo AI UAT
Run the LDC and select **Run 7-Photo AI UAT**. The focused gate verifies fixture integrity and automatically runs AI-UAT-000…006 through the real Step 2 workflow and production YuNet detector. Expected sequence: READY, REVIEW, REVIEW, REVIEW, REVIEW, READY, REVIEW; the original is repeated for stability. Inspect per-case screenshots before creating the support archive.

# v0.13.4 Acceptance Notes

Local engineering sequence is complete: targeted `npm run test:v0.13.4` PASS; pilot preflight PASS with **0 required failures / 5 host advisories**; protected-source verification PASS against accepted v0.12.121; full historical regression **159/159 PASS**; controlled seven-case engine calibration **7/7 PASS with 10/10 stable repeats per case**. Remaining promotion gates are Windows One-Click, native 100/125/150% display scaling with six WGC fixtures, and the seven representative photos rerun in the actual Step 2/YuNet workflow. Physical Epson printing is not required because print/layout/raster/printer-handoff production sources are unchanged.

Representative UAT contract: Original=READY; Soft/Blurred=REVIEW; Dark/Gloomy=REVIEW; Bright/Overexposed=REVIEW; Low-Resolution=REVIEW; Clear Glasses=READY; Difficult/Mixed Lighting=REVIEW.

# v0.13.3 Acceptance Notes

Required local gates: PRINTSTAT-132-001, AIQUAL-130-001/002, SCALE-130-001, REG-131-001, BASELINE-132-001, PKG-132-001, full historical regression, fresh extraction. Windows One-Click must include AUTO-PRINTSTAT-132 proving `Preparing print task -> Print task ready`, followed by support-only raster telemetry without changing Current status away from Ready. Scaling must preserve all six existing fixtures at 100/125/150. Remaining real-photo AI UAT categories remain mandatory.

# Rush ID Maker v0.13.1 - Engineering Candidate

Accepted protected baseline: **v0.12.121**. v0.13.0 is **REJECTED / NOT ACCEPTED** because Windows One-Click REGRESSION still executed four direct 0.12-line semver assertions and two stale v0.12.119 baseline/protection assertions. v0.13.1 is a harness-only rollover repair; the proven Advanced AI Phase 1 Photo Quality Inspector product/UI bytes are carried unchanged. Windows acceptance and representative real-photo AI UAT remain pending. Business Layer remains deferred until AI freeze.

# Testing - v0.13.0

Current acceptance focus: Advanced AI Phase 1 Photo Quality Inspector while preserving the accepted v0.12.121 manual workflow. Required new IDs: AIQUAL-130-001, AIQUAL-130-002, SCALE-130-001, BASELINE-130-001, PKG-130-001. Windows scaling adds the sixth `ai-photo-quality-inspector` fixture at 100/125/150%.

# Testing - v0.12.121

Current candidate adds **AUTOACT-121-001** to verify the Playwright/Electron runner supports the standalone `assertHidden` action required by AUTO-014F. Full One-Click and 100/125/150 scaling acceptance remain mandatory on Windows.

# v0.12.120 Testing Priority

Required local order: STATUS-120-001 / SCALE-120-001 -> complete `test:v0.12.120` -> pilot preflight -> protected source -> full historical regression -> source-manifest freeze -> fresh extraction. Windows acceptance adds One-Click plus 100/125/150% scaling with five fixtures, including `operator-status-consolidation`.

## v0.12.119 — One-Click Live Behavior Contract Version-Independence Hotfix

Engineering candidate cloned from rejected v0.12.118 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.118 scaling passed at 100/125/150 with all four fixtures clean, but One-Click REGRESSION failed because two live product-behavior tests pinned package version 0.12.117. v0.12.119 changes release-control/test-harness wiring only: History/Reprint and Settings/Admin live behavior contracts are package-version independent, while release version/title checks remain dedicated metadata tests. Production bytes are carried forward unchanged. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); full historical regression PASS 152/152. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix

Engineering candidate cloned from rejected v0.12.117 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.117 Windows display scaling passed at 100/125/150%, including the new History/Reprint fixture, but One-Click REGRESSION failed because three live registry entries still executed v0.12.116 tests pinned to accepted baseline v0.12.115. v0.12.118 changes release-control/test-harness wiring only; the v0.12.117 History/Reprint product UI bytes are carried forward unchanged. Exactly three production paths remain authorized relative to v0.12.116: `src/index.html`, `src/ui.css`, and `src/renderer.js`. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); historical regression PASS 151/151. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.117 — History/Reprint Operator Workflow Separation + Return-Customer Hierarchy

Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 authorized UI files); historical regression PASS 150/150. Windows acceptance remains pending.

Engineering candidate cloned from accepted v0.12.116. Scope is limited to Step 1 History/Reprint operator presentation. History persistence, reprint identity/audit, photo-vault, layout, raster and printer-handoff behavior remain protected. Windows acceptance is pending.

## v0.12.110 — Step 4 Secondary Scaling Fixture Workflow-State Hotfix

Current candidate. Accepted immutable production baseline remains v0.12.101. v0.12.109 is rejected after Windows scaling proved the Step 3 primary fixture clean but showed the secondary Print-readiness fixture remained on authoritative Step 3 because it used CSS-only Step 4 manipulation. v0.12.110 routes the secondary fixture through `enterWorkflowStep(4, { allowLocked: true })` and verifies authoritative Step 4 state before measurement. No new production `src/` change is authorized.

# Testing - v0.12.109

Engineering: release suite, preflight 0 required failures, full regression, protected-source verification, targeted/full LDC.

Windows acceptance: One-Click all six phases PASS; AUTO-RPR-001 PASS; AUTO-PDF-001 PASS; Display Scaling 100/125/150% PASS; original scale restored; exact-HWND UIA PASS; `mode: wgc`; real frame evidence; authoritative Step 3 workflow state and visible `frame-package-preset-management` fixture.

New regression: `SCALE-109-001`.

Physical Epson print is not required.
