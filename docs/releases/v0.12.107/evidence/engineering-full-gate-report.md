# Rush ID Maker v0.12.107 — LDC Automatic Test Gate

Session: `LDC-20261002033515-4FEB6B`
Overall: **PENDING HUMAN**

| Phase | Status | Detail |
| --- | --- | --- |
| SETUP | PASS | Protected baseline, v0.12.107, Node runner, and run-owned fixture verified. |
| REGRESSION | PASS | Frozen production behavior, privacy/admin, launch/focus, housekeeping/packaging, backup integrity, and scoped-source protection tests passed. |
| UI_AUTOMATION | NOT APPLICABLE | Native Electron UI automation is accepted on the Windows reference machine; non-Windows engineering runs validate the automation contract only. |
| PDF_PRINT | NOT APPLICABLE | Native Electron UI automation is accepted on the Windows reference machine; non-Windows engineering runs validate the automation contract only. |
| FULL_REGRESSION | PASS | Complete historical suite passed. |
| CLEANUP | PASS | Only run-owned temporary fixture was removed and absence verified. |
| REPORT | PASS | Versioned JSON/Markdown gate report and session manifest prepared. |

## Acceptance checks

| Check | Status | Required now | Detail |
| --- | --- | --- | --- |
| Windows one-click UI + PDF gate | PENDING | Yes | Run the v0.12.107 One-Click Automatic Test Gate on the Windows reference machine and require UI_AUTOMATION=PASS plus PDF_PRINT=PASS. |
| Captured visual privacy review | BLOCKED_BY_WINDOWS_AUTOMATION | Yes | Visual review becomes available after the Windows Automatic Test Gate captures screenshots/trace. |
| Windows OS scaling for changed visible UI | NOT_APPLICABLE | No | No visible layout change in this release requires a new OS-scaling cell. |
| Native Windows dialogs | NOT_APPLICABLE | No | v0.12.107 does not change native file/folder/printer dialog behavior. |
| Physical Epson + USB-camera hardware gate | DEFERRED | No | Reserved for a future higher-level hardware validation gate when device-sensitive print behavior changes; Print-to-PDF PASS is not physical-output PASS. |

## Remaining operator checks
- Run the v0.12.107 One-Click Automatic Test Gate on the Windows reference machine and require UI_AUTOMATION=PASS plus PDF_PRINT=PASS.
- Visual review becomes available after the Windows Automatic Test Gate captures screenshots/trace.

## Protected production source
- Baseline: v0.12.101
- Status: PASS
- Baseline files unchanged: 61
- Authorized scoped changes: 2
- Current src files: 63
- Failures: 0

