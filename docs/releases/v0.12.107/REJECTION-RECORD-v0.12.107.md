# Rejection Record - Rush ID Maker v0.12.107

**Release:** v0.12.107 - Deterministic WGC Recording Evidence Hotfix  
**State:** REJECTED / NOT ACCEPTED  
**Evidence package reviewed:** `sessions.zip`  
**Evidence package SHA-256:** `a93c5370a7fb1afbe3a08398aaf43b7438fbdb8682a0123d707c0bff34674f2a`

## Windows evidence

### Standard One-Click session

Session `LDC-20261002034846-260B60`:

- SETUP PASS
- REGRESSION PASS
- UI_AUTOMATION PASS
- PDF_PRINT PASS
- CLEANUP PASS
- REPORT PASS
- command results 60/60 PASS
- Playwright/Electron 29/29 PASS
- `AUTO-RPR-001` PASS
- `AUTO-PDF-001` PASS
- production protection PASS against v0.12.101: 61 unchanged + exactly two authorized UI files, 0 failures
- final state PENDING HUMAN only because visual privacy review had not been marked complete in the raw session

### Windows Display Scaling session

Session `LDC-20261002034942-08101D`:

- release v0.12.107
- baseline v0.12.101
- original Windows scale 100%
- target 100% scale request/verification PASS
- exact-HWND Microsoft WinApp UI Automation PASS for the LDC
- exact-HWND Microsoft WinApp UI Automation PASS for Rush ID Maker
- WinApp `ui record` exited 0 and explicitly reported `mode: "wgc"` for both windows
- WinApp emitted recording MP4 files and frame artifacts
- gate nevertheless failed with `CAPTURE_FRAME_MISSING`

## Root cause

v0.12.107 constructed the expected frame directory as:

`videoPath + ".frames"`

For a recording such as:

`rush-id-maker-100-percent-wgc-proof.mp4`

the adapter searched:

`rush-id-maker-100-percent-wgc-proof.mp4.frames`

WinApp CLI 0.7.0 actually returned the authoritative frame directory in JSON as:

`rush-id-maker-100-percent-wgc-proof.frames`

and the archive contains the corresponding frame artifact.

Therefore the failure is an LDC evidence-path resolution defect. The WGC recording itself succeeded.

## Disposition

v0.12.107 is rejected rather than patched in place. v0.12.108 corrects only frame-artifact path resolution while preserving the exact-HWND UI Automation + explicit WGC recording architecture and all protected Rush ID Maker production behavior.
