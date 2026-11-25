# Release Notes — v0.12.49 Security & Diagnostics Hardening

## Added
- Renderer Content Security Policy with local-only scripts and no `unsafe-eval`.
- Trusted IPC caller validation for all main-process handlers.
- Popup/navigation blocking and default-deny browser permission policy.
- Change-only Step 3 viewport telemetry helper.

## Preserved
- v0.12.48 fixed Step 3 viewport behavior.
- History → Reprint → Step 3 review guard.
- populated Step 4 4×6 preview generation.
- normalized YuNet eye-roll behavior.
- MODNet/GrabCut processing and current print mathematics.

## Validation
- Full automated `npm test` passes, including v0.12.43–v0.12.48 regressions and the new v0.12.49 security/telemetry test.
- Windows Electron runtime acceptance remains required for the CSP warning and legitimate IPC workflows.
