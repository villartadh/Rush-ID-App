# Rush ID Maker v0.12.81 - Test Report

## Release
**Evidence Status Reconciliation + Operator-Friendly Diagnostics**

Accepted baseline: v0.12.80. Rollback: v0.12.79. Frozen UI/physical-print reference: v0.12.69.

## Scope under test
1. Plain-language App Status operator view.
2. Background preservation of sanitized technical evidence.
3. Simplified Copy/Save/Clear behavior.
4. Gate/session/support evidence-status reconciliation.
5. Existing Playwright/Electron and PDF_PRINT regression behavior.
6. Protected production source scope.

## Engineering results
- Focused v0.12.81 suite: **PASS**.
- Preflight: **PASS**, 0 required failures; expected clean-host advisories only.
- Complete historical regression through v0.12.81: **PASS**.
- Protected production source: **PASS** - 63 expected/current files, 59 unchanged from accepted v0.12.80, 4 authorized diagnostic/status-summary changes, 0 failures.
- Current source manifest: **583 files**, byte/hash verification PASS.
- Targeted engineering gate: `LDC-20260928112550-1B93B2` - **PENDING HUMAN** with required engineering phases PASS and Windows/PDF/scaling cells explicit.
- Full engineering gate: `LDC-20260928112723-6A95C2` - **PENDING HUMAN**; setup, regression, full historical regression, cleanup and report PASS. Live Windows Playwright/PDF evidence remains intentionally pending on this non-Windows host.
- Full-gate engineering support archive SHA-256: `4cb05dad2240650cd359895e60e46a8806b9cd83bf70a59a0ac9fec483d2611e`.

## Windows acceptance required
- One-click gate: UI_AUTOMATION and PDF_PRINT must pass.
- Visual evidence must be reviewed and approved.
- App Status expanded/collapsed must be checked at Windows 100%, 125% and 150% scaling.
- After Windows automation/visual review, the reconciled report must remove those completed instructions while retaining only genuinely pending cells.

Physical Epson + USB-camera validation is **DEFERRED** because this release does not change print/device behavior.
