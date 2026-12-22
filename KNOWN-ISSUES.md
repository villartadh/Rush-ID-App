## Current open gates — 2026-12-22

The historical v0.13.6 candidate gates below are superseded by [accepted release #1](https://github.com/villartadh/Rush-ID-App/issues/1), including owner attestation (not independently inspected human evidence). The v0.14.0 Business pilot remains unpromoted. Open: durable installer preservation, clean Windows prerequisites (including Visual C++ runtime), operator photo-to-order and native export, full retention/rollback acceptance, and applicable physical print acceptance. See [live tracker #2](https://github.com/villartadh/Rush-ID-App/issues/2). Do not repeat accepted baseline gates absent relevant changes.

---

Historical records below are retained verbatim; they are not current instructions.

## Current v0.13.6 candidate
Mixed-lighting advisory repair; development checkpoint d92b654 passed hosted Windows seven-photo test (8/8). Exact v0.13.6 engineering and native acceptance pending. See [release dossier](docs/releases/v0.13.6/RELEASE-DOSSIER-v0.13.6.md).

## v0.13.5 pending validation
The seven-photo automation harness is locally contract-tested, but actual Windows Step 2/YuNet results remain pending. The Difficult/Mixed Lighting case may expose a remaining threshold/calibration issue; if it returns READY, treat it as a real UAT failure rather than weakening the expected result.

# v0.13.4 Known Issues / Promotion Gates

- v0.13.3 real-photo UAT blockers are addressed locally: controlled engine UAT is 7/7 PASS with 10/10 stable repeats per case; they must still be re-proven in the actual Windows Step 2/YuNet workflow.
- Required UAT: Original/reference, soft/blurred, dark/gloomy, bright/overexposed, low-resolution, clear glasses, difficult/mixed lighting; repeat the reference and any borderline result for stability.
- Windows One-Click and exact-HWND/WGC 100/125/150% scaling remain mandatory.
- Physical Epson printing is not required because print/layout/raster/printer-handoff sources are unchanged.
- Business Layer remains out of scope until Advanced AI Phase 1 is accepted/frozen.

# v0.13.3 Known Issues / Promotion Gates

- Print-status stale-state defect found in v0.13.1 real-photo UAT is addressed in this candidate and must be re-proven on Windows.
- AI Photo Quality Inspector normal/sharp portrait case: PASS evidence preserved from v0.13.1 UAT.
- Remaining AI threshold UAT pending: blurred, dark/gloomy, bright/overexposed, low-resolution, glasses, difficult/mixed lighting.
- Business Layer remains out of scope.

# Known Issues - v0.13.0

- Windows acceptance is pending.
- Phase 1 quality thresholds are engineering defaults and require real-photo UAT before being considered production-stable.
- The inspector is advisory-only and does not certify compliance with a specific authority.

# Known Issues - v0.12.121

Windows acceptance is pending. v0.12.120 rejection root cause is closed locally by explicit standalone `assertHidden` support in the Playwright/Electron runner; exact-package Windows One-Click and scaling evidence are still required for promotion.

# Known Issues - v0.12.120

No known production photo/layout/print regression is introduced by v0.12.120.

Windows acceptance is pending. The new `operator-status-consolidation` scaling fixture must prove the compact App Status presentation at 100%, 125%, and 150% with Recent activity collapsed by default and no clipping/overflow. Existing Step 3, genuine Step 4 readiness, Settings/Admin, and History/Reprint scaling fixtures remain mandatory.

Physical Epson print is not required because print/layout/raster/printer-handoff sources are unchanged.

After v0.12.120 acceptance, the next product phase is Advanced AI. Business/pricing/cashier/reporting remains intentionally deferred until AI validation and production freeze.
