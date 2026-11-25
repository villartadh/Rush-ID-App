# Rush ID Maker v0.12.70 — App Brief

## Release title
**Local Development Control (LDC) Foundation**

## Accepted starting point
- Accepted baseline: **v0.12.69 — Final UI Freeze: Quality Confirmation & Accessibility/Scaling Validation**
- Candidate: **v0.12.70**
- Production-source rule: the entire accepted `src/` tree is protected by `tools/ldc/protected-baseline-v0.12.69.json` and must remain hash-identical in this release.

## Problem
Rush ID Maker has a mature automated regression suite and an in-app Diagnostic Monitor, but release engineering is still command/document driven. Repeated development needs a safer local control surface that exposes baseline integrity, ordered development gates, controlled test execution, evidence status, privacy boundaries and support-archive creation without changing production photo/print behavior.

## Primary user
Developer/operator maintaining Rush ID Maker on the Windows reference machine.

## Primary jobs
1. Verify the accepted baseline has not been modified.
2. Run targeted or full regression from a controlled local UI.
3. Observe real test progress and command results.
4. Preserve a versioned session report with safe interaction metadata.
5. Create a sanitized support archive for a settled test session.
6. Keep native Windows and physical-device checks explicitly pending when automation cannot establish them.

## In scope
- Sandboxed Electron LDC under `tools/ldc/`.
- G0–G7 status display.
- SHA-256 protected production-source verification.
- Automatic Test Gate phases: SETUP, REGRESSION, UI_AUTOMATION, optional FULL_REGRESSION, CLEANUP, REPORT.
- Session IDs, command logs, gate report, source-status manifest and safe interaction metadata.
- Text privacy scan and standalone support ZIP with SHA-256.
- Windows UAT guide and release documentation.

## Out of scope
- Any intentional change to production `src/` behavior.
- New photo-processing, face-detection, MODNet, Auto Frame, layout, printing, history or persistence features.
- Automated physical-print certification.
- Global keyboard capture, printable-key logging, clipboard capture, customer photo capture or automatic upload.
- Treating a source-contract/UI-contract test as a native Windows acceptance result.

## Quality targets
- **Reliability:** any production `src/` hash mismatch blocks the gate.
- **Safety:** cleanup removes only the active session's run-owned temporary folder and verifies removal.
- **Privacy:** printable keys and typed values are redacted; pixel evidence is not auto-captured.
- **Traceability:** every gate run receives a session ID and versioned report.
- **Recoverability:** v0.12.69 stays intact and separately identifiable as rollback/accepted baseline.
- **Usability:** LDC uses keyboard-focus styling and responsive layouts; Windows UI acceptance remains required.

## Acceptance boundary
v0.12.70 remains a **candidate** after automated verification. It becomes accepted only after the versioned Windows LDC UAT passes and evidence is reviewed. Because production `src/` is intentionally unchanged, a new physical print is not a mandatory release change gate; any observed print regression is still blocking.
