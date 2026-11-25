# Rush ID Maker Local Development Control — v0.12.72

## Purpose
v0.12.72 is the first post-UI-freeze product release to intentionally change production code while retaining the accepted LDC/test infrastructure. Therefore source protection changes from total immutability to an explicit **scoped-change contract**.

## Baselines
- Engineering baseline: v0.12.71 (accepted Windows LDC/launcher)
- Production behavior reference: v0.12.69 Final UI Freeze

## Scoped protection model
`tools/ldc/protected-baseline-v0.12.71.json` contains the accepted baseline hashes and an allowlist for exactly three v0.12.72 production files. The verifier:
1. requires all non-allowlisted baseline files to keep their accepted SHA-256,
2. permits hash changes only for allowlisted existing files,
3. permits only allowlisted new production files,
4. blocks missing baseline files or unexpected new production files,
5. reports unchanged-file, authorized-change and failure counts.

This prevents privacy/admin work from silently modifying rendering, layout, printing, Reprint or UI files.

## Automatic gate
Targeted gate order:
1. protected setup,
2. v0.12.69 frozen-contract regression,
3. v0.12.70 LDC historical regression,
4. v0.12.71 runner/launcher regressions,
5. v0.12.72 privacy operations regression,
6. v0.12.72 IPC/service-boundary regression,
7. v0.12.72 scoped-production protection,
8. v0.12.72 LDC UI contract,
9. cleanup and report.

Full Gate adds the complete historical `npm test` suite.

## Native acceptance boundary
Automation proves deterministic service behavior and source scope. Windows UAT still verifies actual LDC settlement and that the main app/Settings privacy surfaces open normally. Physical print is inherited because print/layout/UI source files are unchanged.
