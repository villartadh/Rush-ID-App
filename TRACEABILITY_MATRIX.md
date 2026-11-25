## v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix

Engineering candidate cloned from rejected v0.12.117 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.117 Windows display scaling passed at 100/125/150%, including the new History/Reprint fixture, but One-Click REGRESSION failed because three live registry entries still executed v0.12.116 tests pinned to accepted baseline v0.12.115. v0.12.118 changes release-control/test-harness wiring only; the v0.12.117 History/Reprint product UI bytes are carried forward unchanged. Exactly three production paths remain authorized relative to v0.12.116: `src/index.html`, `src/ui.css`, and `src/renderer.js`. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); historical regression PASS 151/151. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.117 — History/Reprint Operator Workflow Separation + Return-Customer Hierarchy

Engineering candidate cloned from accepted v0.12.116. Scope is limited to Step 1 History/Reprint operator presentation. History persistence, reprint identity/audit, photo-vault, layout, raster and printer-handoff behavior remain protected. Windows acceptance is pending.

# v0.12.115 Current Traceability

| Requirement | Implementation | Regression | Expected evidence |
|---|---|---|---|
| REG-115-001 live vs historical baseline separation | `registry-v0.12.115.json` | `one-click-historical-baseline-rollover-v0.12.115.test.js` | stale v0.12.104 baseline assertions absent from live registry; archive-safe v0.12.106 wrapper retained |
| PKG-115-001 registry completeness | `registry-v0.12.115.json` | `acceptance-registry-file-existence-v0.12.115.test.js` | every registered testFile exists |
| Accepted product baseline unchanged | `protected-baseline-v0.12.113.json` | `scoped-production-protection-v0.12.115.test.js` | 63/63 src unchanged, 0 authorized production changes |

# v0.12.114 Current Traceability

| Requirement | Implementation | Verification | Acceptance |
|---|---|---|---|
| BASELINE-114-001 accepted-state truth | `protected-baseline-v0.12.113.json`, acceptance record, protected pointer | `baseline-promotion-sync-v0.12.114.test.js` | 63/63 src unchanged, zero authorized changes |
| PKG-114-001 registry completeness | `registry-v0.12.114.json` | `acceptance-registry-file-existence-v0.12.114.test.js` | every registered testFile exists in packaged source |
| Windows product behavior preserved | carried-forward One-Click/Print-to-PDF/History/Reprint/scaling contracts | full historical regression + Windows support evidence | exact candidate all gates PASS |
| Future functional work isolated | roadmap | documentation hierarchy | Settings/Admin density opens only after v0.12.114 acceptance |

## v0.12.110 — Step 4 Secondary Scaling Fixture Workflow-State Hotfix

Current candidate. Accepted immutable production baseline remains v0.12.101. v0.12.109 is rejected after Windows scaling proved the Step 3 primary fixture clean but showed the secondary Print-readiness fixture remained on authoritative Step 3 because it used CSS-only Step 4 manipulation. v0.12.110 routes the secondary fixture through `enterWorkflowStep(4, { allowLocked: true })` and verifies authoritative Step 4 state before measurement. No new production `src/` change is authorized.

# Traceability Matrix - v0.12.108

| Requirement | Implementation | Automated proof |
| --- | --- | --- |
| Honor WinApp frame directory | `winapp-ui-automation.js` uses `payload.frameArtifacts.directory` | SCALE-108-001 |
| Correct fallback path | derive `<video basename>.frames`, never `*.mp4.frames` | SCALE-108-002 |
| Preserve exact-HWND WGC evidence | current adapter still requires UIA + `mode === "wgc"` + real frame | SCALE-107-001..003 + SCALE-108-001 |
| Protect accepted product behavior | baseline v0.12.101; 61 unchanged + two carried-forward UI paths | scoped production protection |

## v0.12.106 traceability

| Requirement | Implementation | Regression |
| --- | --- | --- |
| Exact native-window identity | `tools/ldc/lib/winapp-ui-automation.js` -> `winapp ui inspect -w` | SCALE-106-001 |
| Native screenshot independent of foreground | `winapp ui screenshot -w` + required `mode=wgc` | SCALE-106-001 |
| Remove fragile foreground verifier from current scaling path | current scaling runner + app smoke use WinApp adapter, not `foreground-verifier` | SCALE-106-002 |
| Beginner one-click prerequisite setup | `tools/bootstrap-launch.ps1` installs pinned Microsoft.winappcli 0.7.0 only when missing | SCALE-106-003 |
| Protect accepted product behavior | accepted v0.12.101 protected manifest; only carried-forward `src/index.html` + `src/ui.css` authorized | scoped production protection |


## v0.12.105 — Display Scaling Foreground Verifier Timeout Hardening
- Candidate: hardens display-scaling exact-HWND foreground helper process budget; no new production src changes.
- Accepted baseline remains v0.12.101; v0.12.104 rejected after 100% app foreground helper process timeout.
# Traceability Matrix - v0.12.104

Current candidate: **v0.12.104 - Display Scaling Protected-Baseline Loader Hotfix**  
Accepted baseline: **v0.12.113**  
Rollback/reference: **v0.12.100**  
v0.12.103: **REJECTED** - standard One-Click passed, but Windows display scaling could not start because `loadProtectedManifest` was undefined.  
Production scope remains unchanged from v0.12.102: `src/index.html` and `src/ui.css` are the only authorized changes versus accepted v0.12.101.

# Current release traceability - v0.12.103

| Requirement | Implementation | Automated evidence | Windows acceptance |
|---|---|---|---|
| SCALE-103-001 baseline truth | `display-scaling-runner.js` derives `loadProtectedManifest().acceptedBaseline` | `display-scaling-evidence-v0.12.103.test.js` | scaling gate report baseline must be 0.12.101 |
| SCALE-103-002 changed-UI scaling evidence | `display-scale-smoke-runner.js` fixture `frame-package-preset-management` | release test + preflight | 100/125/150 screenshots/layout reports |
| Preserve Step 3 UI | no additional `src/` change vs v0.12.102 | `frame-package-hierarchy-v0.12.102.test.js` | visual review at all scales |
| Preserve History/Reprint + PDF | unchanged accepted behavior | AUTO-RPR-001 / AUTO-PDF-001 | standard One-Click gate |

# Traceability matrix - v0.12.98

| Requirement | Implementation | Verification |
|---|---|---|
| Historical source identity is immutable during reprint | `src/renderer.js` reprintContext + writable-ID guard | HIST-001..004, RPR-001..022 |
| Reprint routes through Step 3 Frame & Package | existing workflow gate preserved | RPR-003/RPR-004 + runtime workflow regression |
| Reprint photo writes use active ID | active asset copy / `getWritableJobId()` | RPR-018 |
| History writes use active ID | `getWritableJobId()` before persistence | RPR-019 |
| Print preserves source linkage without source identity reuse | snapshot reprint audit + guarded print job ID | RPR-020 |
| Accepted v0.12.97 layout remains protected | byte-identical layout engine | LAYOUT-097-001..005 |
| 4x6 / 300 DPI / PDF proof remains protected | unchanged print/layout modules | PRINT-BASE-001..002, PDF-BASE-001..002 |
| Production source scope | `tools/ldc/protected-baseline-v0.12.97.json` | scoped-production-protection-v0.12.98 |


## v0.12.107 - Deterministic WGC Recording Evidence Hotfix

| Requirement | Implementation | Automated proof |
|---|---|---|
| Exact native-window identity | `tools/ldc/lib/winapp-ui-automation.js` `inspectWindowHandle()` | SCALE-107-001 |
| Explicit WGC proof | bounded exact-HWND `ui record --json`, `mode === wgc` | SCALE-107-001 |
| No screenshot JSON mode inference | acceptance capture no longer uses `ui screenshot -w` | SCALE-107-002 |
| No fallback accepted | non-WGC result fails closed | SCALE-107-003 |
| Reviewable native evidence | WinApp `--frames --max-edge 4096`; first frame copied to evidence image | SCALE-107-001 |
| Production behavior protected | accepted v0.12.101 manifest; 61 unchanged + two carried-forward UI paths | scoped production test |
