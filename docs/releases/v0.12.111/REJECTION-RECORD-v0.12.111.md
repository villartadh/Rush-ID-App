# Rush ID Maker v0.12.111 - Rejection Record

**Status:** NOT ACCEPTED  
**Accepted baseline remains:** v0.12.101

## Windows evidence
On 2026-10-03 at 23:02:08, the One-Click bootstrap started from `E:\APP\RIM LDC`. It correctly detected v0.12.111 and ran first-run `npm install`. npm completed successfully (`added 14 packages, and audited 15 packages in 10s`) but emitted ordinary stderr notice/audit text. The Windows PowerShell bootstrap then logged `ERROR: npm notice` and stopped safely before LDC launch.

## Root cause
`tools/bootstrap-launch.ps1` used global `$ErrorActionPreference = 'Stop'` together with native command `2>&1` pipelines. Windows PowerShell 5.1 can represent native stderr as PowerShell error records; benign npm notice/warning stderr therefore terminated the script before the explicit `$LASTEXITCODE` check.

## Decision
Reject v0.12.111 for Windows startup acceptance. Do not suppress npm output and do not ignore non-zero native exit codes. v0.12.112 must log both streams while judging native command success strictly by process exit code. Production photo/layout/print source is not implicated.
