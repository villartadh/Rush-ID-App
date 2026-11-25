# Test Report — v0.12.46

Automated validation on Windows: full `npm test` PASS, including all existing framing constraints and new monitor runtime tests. The optional `npm run test:monitor-electron` passed using Electron 38.8.6 with temporary user data, a generated PNG and simulated dialogs. It verifies startup, native selection/read/decode/workspace, new-job initialization, cancel, picker rejection, invalid-image onerror, console/uncaught/rejection capture, collapse, copy/export, Clear, all four workflow panel positions, and reload continuity.

The original user portrait and physical native file-dialog interaction were not retested. Real YuNet/MODNet/GrabCut processing quality and physical Epson L11050/PrintFab output were not run in this release validation. The test harness never submits a physical print job. Automated results do not establish production acceptance.

Environment: Windows x64, Node 24.21.0, Electron 38.8.6. Initial runtime test reproduced ReferenceError: Cannot access workflow before initialization. After delayed bootstrap, synthetic 600×800 PNG loaded successfully. Runtime test code is tests/diagnostic-monitor-electron.cjs.

Dependency audit (2026-09-25): npm audit reported two high-severity dependency entries (Electron and extract-zip) in the inherited Electron 38 dependency tree. The suggested remediation is a major Electron upgrade, intentionally left for a separate compatibility-tested release. See handoff validation/npm-audit.json. This release is a diagnostic development checkpoint, not a security-cleared production release.
