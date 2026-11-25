# Rush ID Maker v0.12.112
## Windows PowerShell Native Stderr Bootstrap Classification Hotfix

**Release state:** Engineering candidate - Windows acceptance pending  
**Accepted immutable production baseline:** v0.12.101  
**Immediate predecessor:** v0.12.111 - NOT ACCEPTED on Windows startup  
**Rollback/reference:** v0.12.100

## Abstract
v0.12.112 fixes a Windows PowerShell 5.1 bootstrap-classification defect discovered during the first Windows run of v0.12.111. The first-run `npm install` completed successfully, but npm emitted ordinary `notice`/audit output on stderr. Because the launcher combined native stderr with `2>&1` while global `$ErrorActionPreference = 'Stop'` was active, Windows PowerShell promoted the benign native stderr record into the script catch path before the intended `$LASTEXITCODE` check. v0.12.112 introduces `Invoke-NativeLogged`: stdout and stderr are still written to the bootstrap log, while success/failure is determined by the native process exit code. Non-zero exit codes still fail closed. No production `src/` file is changed.

## Introduction
The Windows v0.12.111 run started correctly, detected Node/npm/WinApp CLI, identified candidate v0.12.111, and ran dependency installation. npm reported `added 14 packages, and audited 15 packages in 10s`, then emitted audit/notice text. The launcher incorrectly logged `ERROR: npm notice` and stopped before LDC launch. This prevented Windows acceptance of the otherwise engineering-tested v0.12.111 candidate.

The accepted production baseline remains v0.12.101. v0.12.111's Secondary Print-Readiness Fixture Diagnostic Coherence Hotfix is preserved behaviorally: its scaling fixture still loads a synthetic image through `setInputFiles`, creates a real package, requires production-generated Print readiness, and fails on new `.severity-ERROR` operator rows.

## Methods
### Bootstrap repair
`tools/bootstrap-launch.ps1` now routes native setup/check commands through `Invoke-NativeLogged`.

The helper:
- temporarily uses `ErrorActionPreference = Continue` only while the native process is running;
- merges stdout/stderr into the normal bootstrap logger;
- captures `$LASTEXITCODE` immediately after the native process;
- restores the previous PowerShell error-action preference in `finally`;
- returns the native exit code to the caller;
- preserves fail-closed behavior for any non-zero native exit code.

The helper is used for:
- `winget` WinApp CLI provisioning;
- first-run `npm install`;
- runtime compatibility check;
- Electron installation;
- face-engine PowerShell setup;
- pilot preflight.

### Protected production contract
No new production `src/` change is authorized. The accepted v0.12.101 production-source contract remains 61 unchanged files plus the two already authorized carried-forward UI files `src/index.html` and `src/ui.css`.

### Carried-forward v0.12.111 contract
The secondary scaling fixture must continue to use real workflow state: `setInputFiles`, package quantity/add UI, normal Continue into Step 4, production-generated readiness, and zero new `.severity-ERROR` diagnostics. DOM-forced readiness remains forbidden.

## Engineering results
Local engineering validation passed: BOOT-112-001 and the complete v0.12.112 targeted suite PASS; v0.12.111 Step 4 diagnostic-coherence PASS; pilot preflight PASS with 0 required failures and 5 expected non-Windows advisories; protected production source PASS with 61 unchanged v0.12.101 files plus exactly the two carried-forward authorized UI files; and the full historical regression PASS at 145/145 package test groups. The first historical attempt stopped at an old v0.12.58 static source-text assertion after command tokenization changed; nonfunctional compatibility markers restored that historical source contract without reverting the safe native-command invocation.

Final source-manifest and fresh-extraction integrity are packaging gates and must pass on the final bytes.

Windows acceptance must then prove the exact packaged Source Candidate:
1. One-Click startup continues after benign npm `notice`/warning stderr when npm exits 0.
2. Genuine non-zero native command exit still stops startup safely.
3. Automatic Test Gate phases SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS.
4. Display Scaling Test All & Restore passes at 100%, 125%, and 150%, with exact DPR, exact-HWND Microsoft WinApp UI Automation, WGC evidence, genuine production-generated Step 4 Ready state, zero new operator ERROR rows, and original-scale restoration.

## Discussion
The defect was in launcher error classification, not npm installation, Electron, the production app, PrintEngine, LayoutEngine, raster generation, package placement, or printer handoff. Suppressing stderr globally would be unsafe because it could hide useful diagnostics. The narrower design keeps stderr visible while using the process exit code as the authoritative native-command success signal.

Settings/admin density and other accepted UI contracts are outside this hotfix and remain protected by historical regression coverage.

## Physical-print decision
Physical Epson print is not required for v0.12.112 because this release makes no production print/layout/raster/printer-handoff source change.

## Promotion rule
Do not promote v0.12.112 from engineering candidate until the exact Source Candidate ZIP passes Windows One-Click and Display Scaling acceptance evidence. v0.12.101 remains the accepted immutable production baseline until promotion is explicitly recorded.
