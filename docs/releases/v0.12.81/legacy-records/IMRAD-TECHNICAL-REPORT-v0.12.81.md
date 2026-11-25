# Rush ID Maker v0.12.81
## Evidence Status Reconciliation + Operator-Friendly Diagnostics

### Abstract
Rush ID Maker v0.12.81 improves operational diagnostics without weakening the detailed evidence needed for software support. Earlier releases used a persistent diagnostic console that exposed engineering-oriented events directly in the application. The new release separates two audiences: operators receive a plain-language App Status panel, while sanitized technical events continue to be captured in the background for evidence sessions and support archives. The release also reconciles Automatic Test Gate acceptance status after Windows automation and visual review so completed tasks do not remain as stale pending-human instructions. Development is scoped from accepted v0.12.80; photo processing, framing, package layout and print calculations remain protected. The accepted Playwright/Electron one-click framework and Print-to-PDF phase are retained. Verification includes focused monitor/evidence tests, historical regression, source protection, isolated UI automation, PDF print proof, cleanup and archive-integrity checks. Because the visible App Status panel changes, Windows 100%, 125% and 150% scaling remains an explicit operator acceptance cell until observed.

## Introduction
Rush ID Maker is an offline-first Electron application for preparing and printing ID-photo packages. The project has progressively added structured diagnostics, a Local Development Control (LDC), Playwright/Electron end-to-end automation, correlated evidence sessions, and automated Print-to-PDF verification. These capabilities improve reproducibility, but a raw technical monitor is not ideal for an operator who primarily needs to know whether the application is ready, what is happening, and what action to take.

v0.12.81 therefore separates operator communication from engineering evidence. The normal application surface must remain understandable while the detailed sanitized record remains available for archived support analysis.

### Objectives
1. Replace the normal engineering-style monitor presentation with a plain-language App Status panel.
2. Preserve complete sanitized background diagnostic capture even while the panel is collapsed or cleared.
3. Make Copy/Save produce an operator summary by default.
4. Reconcile completed acceptance cells across gate report, settled session manifest and support archive.
5. Preserve accepted Playwright/Electron and Print-to-PDF behavior and protect unrelated production source.

### Scope and limitations
The release changes only the diagnostic presentation/export boundary plus LDC evidence reconciliation. It does not change photo algorithms, framing, package layout, PDF geometry or physical printer behavior. Print-to-PDF remains software evidence only. Physical Epson + USB-camera validation remains deferred to a future hardware-sensitive release.

## Related systems and engineering basis
The release follows the project G0-G7 discipline: protect the accepted baseline, define testable scope, isolate implementation, run focused and historical regression, perform native/operator acceptance, and distribute separate versioned artifacts. The LDC remains the test/evidence orchestrator; Playwright Core drives the Electron renderer; direct tests verify deterministic contracts; native/hardware checks remain separately classified.

## Methods
### Baseline and protected scope
Development clones accepted v0.12.80. A v0.12.80 protected-source manifest hashes the accepted 63-file production tree. Only `src/index.html`, `src/ui.css`, `src/diagnostics/monitor.js`, and `src/main.js` are authorized for this release. All photo/framing/layout/print/persistence/backup/privacy behavior remains protected.

### Operator-friendly monitor
The renderer retains a 5,000-event sanitized technical buffer but transforms selected events into a bounded operator-facing activity list. DEBUG and routine engineering categories are suppressed from the normal view. WARN/ERROR events are translated into plain-language problem, explanation and next-action guidance. The panel remains persistent and capture continues while collapsed.

`Clear status` resets only the operator display. `Copy summary` and `Save summary` export a human-readable current state and recent activity; raw technical data remains excluded from those ordinary outputs.

### Evidence reconciliation
The LDC derives acceptance checks from actual phase status and visual-review evidence. Windows automation and visual review become COMPLETED when their evidence exists. OS scaling remains PENDING for v0.12.81 because visible UI changed. Native-dialog behavior is NOT APPLICABLE to this scope, while the future physical Epson/USB-camera gate is DEFERRED. Reconciliation rewrites gate JSON/Markdown and aligns the settled session manifest. The support archive refuses a session/gate status mismatch.

### Verification plan
Verification includes monitor unit/runtime contracts, evidence-reconciliation tests, Playwright plan/UI-contract tests, source protection, preflight, complete historical regression, LDC Targeted/Full gates, support-archive integrity, source manifest and fresh-extraction verification. Windows G5 adds the one-click live run, visual review and 100/125/150% App Status scaling check.

## Results
Engineering verification passed the focused v0.12.81 suite, preflight with zero required failures, and the complete historical regression through v0.12.81. Protected-source comparison against accepted v0.12.80 reports 63 expected/current production files: 59 remain byte-for-byte unchanged, four diagnostic/status-summary files are explicitly authorized, and zero protection failures are present. The current source manifest records 583 packaged source files and verifies byte-for-byte.

The targeted engineering gate `LDC-20260928112550-1B93B2` and full engineering gate `LDC-20260928112723-6A95C2` both settle as **PENDING HUMAN**, which is the expected non-Windows result. Setup, regression, cleanup and report phases pass; the full gate also passes the complete historical regression. Live Windows Playwright UI automation, live PDF_PRINT evidence, visual privacy review and the changed-panel 100%/125%/150% OS-scaling cells remain explicitly pending rather than being inferred from local engineering success. The final engineering support archive for the full gate has SHA-256 `4cb05dad2240650cd359895e60e46a8806b9cd83bf70a59a0ac9fec483d2611e`.

No photo-processing, framing, package-layout or print-engine change is authorized in this release. Physical Epson + USB-camera validation remains deferred because the release does not modify device-sensitive print behavior.

## Discussion
The design intentionally does not discard technical diagnostics. It changes who sees what by default. Operators receive actionable language; engineering evidence remains available in controlled archives. This reduces UI noise without sacrificing diagnosis, correlation or reproducibility. Reconciled acceptance state also prevents stale instructions from undermining confidence in otherwise completed evidence.

A limitation is that translating technical events into friendly messages is necessarily category-based. Unknown events may remain hidden unless warning/error severity makes them operator-relevant. The raw sanitized technical record therefore remains authoritative for support analysis.

## Conclusion
v0.12.81 establishes a two-layer diagnostic model: simple operator communication in the application and detailed evidence in the archived support workflow. Promotion requires engineering gates plus Windows one-click, visual review and scaling acceptance of the changed panel.

## Recommendations
Continue expanding plain-language mappings only when real field events justify them. Keep raw evidence private, sanitized and archive-oriented. Preserve Print-to-PDF as the normal software print regression and defer camera-assisted physical Epson verification until hardware-sensitive print behavior changes.

## References
- ISO/IEC 25010:2023, Systems and software Quality Requirements and Evaluation (SQuaRE) - Product quality model.
- NIST SP 800-218, Secure Software Development Framework (SSDF) Version 1.1.
- Playwright documentation, Electron automation APIs.
- Electron documentation, BrowserWindow and webContents APIs.

## Appendix A - Required acceptance evidence
- Focused v0.12.81 test output.
- Preflight and complete historical regression.
- LDC gate/session report and support archive.
- Protected-source result.
- Windows one-click screenshots/trace and visual-review record.
- Windows 100%, 125%, 150% App Status evidence.
