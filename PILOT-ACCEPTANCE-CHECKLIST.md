## v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix

Engineering candidate cloned from rejected v0.12.117 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.117 Windows display scaling passed at 100/125/150%, including the new History/Reprint fixture, but One-Click REGRESSION failed because three live registry entries still executed v0.12.116 tests pinned to accepted baseline v0.12.115. v0.12.118 changes release-control/test-harness wiring only; the v0.12.117 History/Reprint product UI bytes are carried forward unchanged. Exactly three production paths remain authorized relative to v0.12.116: `src/index.html`, `src/ui.css`, and `src/renderer.js`. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); historical regression PASS 151/151. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.117 — History/Reprint Operator Workflow Separation + Return-Customer Hierarchy

Engineering candidate cloned from accepted v0.12.116. Scope is limited to Step 1 History/Reprint operator presentation. History persistence, reprint identity/audit, photo-vault, layout, raster and printer-handoff behavior remain protected. Windows acceptance is pending.

# Pilot Acceptance Checklist - v0.12.96

- [ ] Candidate v0.12.96 / accepted v0.12.94 / rollback v0.12.93 shown correctly.
- [ ] Current-title stale-check collision regression PASS.
- [ ] One-Click AUTO-002 exact title PASS.
- [ ] One-Click AUTO-002B stale wording PASS without rejecting the exact current title.
- [ ] Remaining Electron UI automation PASS.
- [ ] Exact 6x4 Print-to-PDF PASS.
- [ ] Visual/privacy review PASS.
- [ ] Support ZIP integrity PASS.
- [ ] No production `src/` changes detected.

100%/125%/150% scaling and a new physical Epson print are not required because v0.12.96 changes no production UI/layout/print behavior.
