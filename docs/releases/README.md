## Current candidate: [v0.13.6](v0.13.6/RELEASE-DOSSIER-v0.13.6.md) — NOT PROMOTED

- **v0.13.5 — Advanced AI Phase 1: Automated Seven-Photo UAT Gate** — candidate; separate LDC button automatically runs AI-UAT-000…006 through Step 2/YuNet with per-case evidence. Windows acceptance pending.
# Current release candidate

- v0.13.2 - Advanced AI Phase 1: Print Operator Status State-Coherence Hotfix
- Accepted protected baseline: v0.12.121
- v0.13.1: not promoted after real-photo UAT exposed print-status coherence defect; normal/sharp AI UAT PASS preserved.
- Windows acceptance + remaining real-photo AI UAT pending.

- **v0.13.1** - Advanced AI Phase 1: One-Click 0.13-Line Registry + Baseline Rollover Hotfix - engineering candidate; Windows acceptance + real-photo AI UAT pending.
- **v0.12.121** - One-Click Hidden-State Automation Action Support Hotfix - ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING; accepted baseline v0.12.119; v0.12.120 rejected after unsupported assertHidden One-Click action; scaling PASS.
- **v0.12.120** - Operator Status Consolidation + Diagnostic Monitor De-duplication - REJECTED / NOT ACCEPTED (AUTO-014F unsupported assertHidden; scaling PASS).
- **v0.12.120** - Operator Status Consolidation + Diagnostic Monitor De-duplication - ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING; accepted baseline v0.12.119; Advanced AI follows acceptance.
- v0.12.119 — One-Click Live Behavior Contract Version-Independence Hotfix — ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING
- v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix — REJECTED / NOT ACCEPTED (One-Click 78/80; two version-pinned live behavior tests; scaling PASS)
- v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix — ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING
- v0.12.117 — History/Reprint Operator Workflow Separation + Return-Customer Hierarchy — REJECTED / NOT ACCEPTED (One-Click REGRESSION stale live-baseline tests; scaling PASS)
- v0.12.117 — History/Reprint Operator Workflow Separation + Return-Customer Hierarchy — ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING
## v0.12.116 — Settings/Admin Density + Operator Hierarchy

Current engineering candidate cloned from **ACCEPTED v0.12.115**. Scope is limited to Settings/Admin presentation and operator hierarchy. Exactly three production paths are authorized: `src/index.html`, `src/ui.css`, and `src/renderer.js`; print/layout/raster/printer-handoff sources remain protected. Windows One-Click and 100/125/150% scaling acceptance are pending.

## v0.12.115 — One-Click Historical Baseline Registry Rollover Hotfix

Current engineering candidate. v0.12.114 is **REJECTED / NOT ACCEPTED** after Windows One-Click `LDC-20261004094258-07D357` failed two stale live-registry baseline assertions. Accepted immutable baseline remains v0.12.113; production src unchanged. v0.12.115 separates current baseline-aware One-Click checks from archive-safe v0.12.106 historical evidence.

## v0.12.114 — Accepted Baseline Consolidation + Release-State Synchronization

Current engineering candidate. v0.12.113 is now **ACCEPTED / IMMUTABLE** after Windows One-Click `LDC-20261004081017-EF3669` and Display Scaling `LDC-20261004081310-D190DA` independently passed. v0.12.114 synchronizes that accepted state into the protected-baseline pointer, LDC status, automation registry/plan, acceptance records and project handoff metadata. **Zero production `src/` changes are authorized.** Accepted baseline: **v0.12.113**. After v0.12.114 acceptance, the next functional scope is **Settings/Admin density and operator hierarchy**.

## v0.12.113 — Windows Acceptance Harness Packaging + Step 4 Fixture Navigation Hotfix

Current candidate. v0.12.112 is **REJECTED / NOT ACCEPTED** after One-Click REGRESSION failed on a missing registry test file and display scaling stopped at 100% on hidden `#quantity` after photo-load workflow state changed. v0.12.113 adds registry-to-package existence validation and authoritative Step 3 re-entry before secondary package controls. Accepted immutable baseline remains v0.12.101; no new production `src/` change is authorized.

- **v0.12.112** — Windows PowerShell Native Stderr Bootstrap Classification Hotfix — **REJECTED / NOT ACCEPTED**; BOOT-112-001 worked, but acceptance harness packaging/navigation defects blocked promotion.

## v0.12.112 — Windows PowerShell Native Stderr Bootstrap Classification Hotfix

Current candidate. v0.12.111 is not accepted after Windows One-Click startup stopped immediately after a successful `npm install` because Windows PowerShell 5.1 promoted npm's benign stderr `notice` record to a terminating error under `$ErrorActionPreference = 'Stop'`. v0.12.112 logs native stdout/stderr through `Invoke-NativeLogged` and fails only on the native process exit code. No production `src/` file is changed; accepted immutable production baseline remains v0.12.101.

- **v0.12.111** — Secondary Print-Readiness Fixture Diagnostic Coherence Hotfix — candidate; repairs secondary Step 4 readiness/Diagnostic Monitor coherence without production source changes.
- **v0.12.110** — Step 4 Secondary Scaling Fixture Workflow-State Hotfix — **REJECTED / NOT ACCEPTED**; authoritative Step 4 was reached, but fixture setup created a real preview error and then DOM-forced visible readiness.
# Rush ID Maker Release Records

- **v0.12.108 - WGC Frame Artifact Path Resolution Hotfix: CANDIDATE / WINDOWS ACCEPTANCE PENDING.**
- **v0.12.107 - Deterministic WGC Recording Evidence Hotfix: REJECTED / NOT ACCEPTED** (WGC succeeded; frame-artifact path resolver searched `*.mp4.frames`).
- **v0.12.101: ACCEPTED immutable baseline.**


- **v0.12.107 - Deterministic WGC Recording Evidence Hotfix: CANDIDATE / WINDOWS ACCEPTANCE PENDING.**
- **v0.12.106 - Windows UI Automation + WGC Scaling Adapter: REJECTED / NOT ACCEPTED** (screenshot JSON capture-mode contract mismatch).
- **v0.12.101: ACCEPTED immutable baseline.**

## Current candidate

- **v0.12.106 - Windows UI Automation + WGC Scaling Adapter** - engineering candidate; accepted baseline v0.12.101; replaces acceptance-critical PowerShell foreground proof with Microsoft WinApp CLI exact-HWND UI Automation + WGC.
- **v0.12.105 - Display Scaling Foreground Verifier Timeout Hardening** - superseded / not accepted after Windows evidence still timed out at the 45-second PowerShell helper budget.

- v0.12.105 — Display Scaling Foreground Verifier Timeout Hardening — ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING
- **v0.12.104 - Display Scaling Protected-Baseline Loader Hotfix**: current candidate; fixes display-scaling protected-baseline loader ReferenceError; production src unchanged from v0.12.103.
- **v0.12.103 - Display Scaling Baseline + Step 3 Evidence Hotfix**: REJECTED; standard One-Click PASS, required display-scaling gate failed before session creation.
- v0.12.103 - Display Scaling Baseline + Step 3 Evidence Hotfix: `v0.12.103/RELEASE-DOSSIER-v0.12.103.md`
# Current release dossier

- `docs/releases/v0.12.101/RELEASE-DOSSIER-v0.12.101.md`
- `docs/releases/v0.12.101/RELEASE-DOSSIER-v0.12.101.pdf`
- Accepted baseline record: `docs/acceptance/ACCEPTANCE-RECORD-v0.12.100.md`

# Current release candidate

- **v0.12.100 - Rush-Mode History/Reprint Automation Hotfix** - engineering candidate; Windows UI/PDF acceptance pending.
- **v0.12.99 - REJECTED** - Rush-hidden Advanced layout caused AUTO-RPR-001 failure in Windows session `LDC-20261001032432-34C071`.

# Current release dossier: v0.12.99

- `docs/releases/v0.12.99/RELEASE-DOSSIER-v0.12.99.md`
- `docs/releases/v0.12.99/RELEASE-DOSSIER-v0.12.99.pdf`

Current candidate: **v0.12.99 - History/Reprint Automation Visibility Hotfix**.  
Accepted immutable baseline: **v0.12.97**.  
v0.12.98 is **REJECTED** after Windows `AUTO-RPR-001` failed because `#clear` was hidden inside the closed Advanced layout disclosure.
- **v0.13.0** - Advanced AI Phase 1: Local Photo Quality Inspector Foundation - engineering candidate / Windows acceptance pending.
