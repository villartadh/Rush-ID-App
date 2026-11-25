# Rush ID Maker v0.12.71 - Technical Project Report

## Title
**Rush ID Maker v0.12.71: Windows LDC Gate Reliability Hotfix and Single-Launcher Bootstrap**

## Abstract
Rush ID Maker v0.12.71 addresses a release-engineering defect observed during Windows testing of v0.12.70. The Local Development Control (LDC) Automatic Test Gate could remain in a running state after the v0.12.69 frozen-contract regression printed a PASS result. Source analysis identified the cause: the LDC used `process.execPath` to launch Node regression scripts. Inside Electron, this resolves to the Electron executable rather than Node, allowing the child to execute script output while remaining alive as an Electron process. The correction introduces explicit Node executable resolution, bounded command timeouts, Windows process-tree termination, operator cancellation, immediate live-session evidence, and conflict prevention between test execution and application launch. The release also introduces a single Windows launcher that performs safe first-run setup, preflight, bootstrap logging, LDC startup, and controlled main-application auto-launch. The accepted v0.12.69 production source tree remains unchanged and hash-protected. Automated preflight, targeted regression, complete historical regression, integrated targeted gate, integrated full gate, and support-archive creation passed in the engineering environment. Native Windows acceptance remains pending and is intentionally not inferred from automated evidence.

## 1. Introduction
### Background
Rush ID Maker uses a protected production baseline and versioned release gates. v0.12.69 completed the UI-freeze acceptance. v0.12.70 introduced an engineering LDC around that protected baseline, but live Windows testing exposed a gate-settlement defect.

### Problem
The v0.12.70 LDC could show the v0.12.69 regression PASS output yet remain indefinitely at `Running targeted controlled gate...`, preventing the session report from settling and blocking G4/G5 acceptance.

### Objectives
1. Ensure LDC regression scripts run under Node rather than Electron on Windows.
2. Add bounded failure/cancellation behavior so no child process can leave the gate permanently busy.
3. Expose session/evidence information while a gate is active.
4. Prevent conflicting application launch during controlled verification.
5. Provide one double-clickable launcher for safe setup and startup.
6. Preserve all accepted v0.12.69 production-source contracts.

### Scope and limitations
The release changes LDC, tests, bootstrap scripts, version metadata, and documentation only. It does not intentionally change production photo processing, framing, package layout, printing, History/Reprint, or accepted accessibility/quality-confirmation behavior. A physical print is not re-certified by this infrastructure release.

## 2. Review of Related Systems / Engineering Basis
The release follows the project's ordered G0-G7 development gates, protected-baseline discipline, deterministic regression testing, diagnostic evidence, explicit pending-human states, and separate release/handoff/support artifacts. The key platform distinction is Electron's main-process executable boundary: Electron provides Node APIs but its `process.execPath` points to Electron itself, so child Node scripts require an explicit Node runner.

## 3. Methods
### Root-cause analysis
The Windows screenshot showed:
- Targeted Gate remained running.
- v0.12.69 frozen-contract regression printed PASS.
- Latest controlled session remained incomplete.
- The operator could still request main-app launch while the gate was active.

Review of `tools/ldc/lib/gate-runner.js` found targeted tests were launched with `process.execPath`. Review of `tools/ldc/main.cjs` confirmed the gate runs inside Electron. The execution-boundary mismatch was therefore treated as the primary cause.

### Implementation
- Added `runtime-tools.js` for Node/npm runner resolution.
- Added environment preference order: `RUSH_ID_NODE_EXE`, `npm_node_execpath`, `NODE`, then `node.exe` fallback on Windows.
- Removed use of Electron `process.execPath` for Node regression children.
- Added command timeout metadata and Windows process-tree termination.
- Added `AbortController` cancellation and `Cancel Active Gate` UI.
- Added immediate RUNNING session ID/evidence path population.
- Disabled/rejected main-app launch during active gates.
- Added one-click `START-RUSH-ID-MAKER.bat` backed by safe PowerShell bootstrap orchestration.
- Preserved SHA-256 protection for the accepted v0.12.69 `src/` tree.

### Verification plan
Tests covered Node resolution under simulated Electron/Windows context, launcher contract, LDC UI/cancel/session behavior, v0.12.70 historical contracts, source preflight, full historical regression, integrated targeted/full gates, cleanup, and support-archive generation.

## 4. Results
Engineering results:
- Protected production source: **PASS - 55/55 files, 0 failures**.
- v0.12.71 Windows runner regression: **PASS**.
- v0.12.71 single-launcher regression: **PASS**.
- v0.12.71 LDC UI/cancel/session contract: **PASS**.
- v0.12.70 historical LDC regression: **PASS** after deliberate forward-compatible maintenance.
- Pilot/LDC source preflight: **PASS** required checks.
- Complete `npm test` historical suite through v0.12.71: **PASS**.
- Integrated Targeted Gate: automated phases **PASS**, overall **PENDING HUMAN**.
- Integrated Full Gate: automated phases including full regression **PASS**, overall **PENDING HUMAN**.
- Support archive generation/privacy/hash: **PASS**.

Native Windows proof of the exact gate-settlement fix remains pending and is the release acceptance gate.

## 5. Discussion
The defect illustrates why process identity must be treated as an explicit platform boundary. A script printing PASS is insufficient evidence that the spawned process has terminated correctly. v0.12.71 therefore records both command result and process lifecycle, adds cancellation/timeout recovery, and surfaces the active evidence session before completion. The one-click launcher further reduces manual setup variability while keeping setup failures visible through bootstrap logs.

Because the production `src/` tree remains unchanged, previously accepted photo/layout/print behavior is inherited by source identity plus historical regression. This does not replace real-device testing if a production regression is observed.

## 6. Conclusions
v0.12.71 corrects the source-level cause of the v0.12.70 Windows LDC hang and adds fail-safe process control and simplified startup. Engineering verification passed. The candidate must remain unaccepted until the Windows reference machine demonstrates that the Targeted Gate now advances and settles and that the single launcher works in a fresh/moved folder.

## 7. Recommendations
- Complete UAT-071-01 through UAT-071-07.
- Preserve v0.12.69 as rollback until acceptance.
- Preserve v0.12.70 evidence as the failed-candidate record.
- Promote v0.12.71 only after support archive and screen recording confirm native behavior.
- Continue future releases through the same protected-baseline and focused-gate discipline.
