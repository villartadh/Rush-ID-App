# Test Report — v0.12.49

## Automated validation

Command: `npm test`

Result: **PASS**.

Coverage includes all existing regression suites plus `tests/security-diagnostics-hardening-v0.12.49.test.js`, which verifies:

- CSP is present, restricts scripts to local assets, and does not permit `unsafe-eval`.
- main-process handlers use trusted IPC registration and caller URL validation.
- popup/navigation and browser permission hardening are present.
- Step 3 viewport telemetry suppresses identical geometry records while reporting real geometry changes.
- trusted renderer URL normalization accepts the expected local file document and rejects external/missing callers.

## Runtime acceptance still required

- Launch on Windows and confirm the insecure-CSP Electron warning is gone.
- Exercise normal workflow and History → Reprint to ensure legitimate preload IPC calls are accepted.
- Confirm Diagnostic Monitor retains meaningful viewport changes without repeated identical records.
- Confirm the existing print submission path remains operational.
