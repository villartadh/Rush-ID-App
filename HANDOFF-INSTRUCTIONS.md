# Handoff Instructions - v0.12.121

Treat v0.12.119 as the accepted/protected baseline and v0.12.120 as rejected immutable evidence. Continue only from the v0.12.121 Source Candidate. Do not redesign the proven App Status UI; this candidate repairs only hidden-state automation action support.

# v0.12.120 Handoff Instructions

Treat v0.12.119 as immutable accepted baseline. v0.12.120 changes only App Status presentation (`src/index.html`, `src/ui.css`, `src/diagnostics/monitor.js`). Do not modify photo, AI, History/Reprint, Settings/Admin, layout, raster, print, or printer-handoff logic in this release.

## v0.12.119 — One-Click Live Behavior Contract Version-Independence Hotfix

Engineering candidate cloned from rejected v0.12.118 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.118 scaling passed at 100/125/150 with all four fixtures clean, but One-Click REGRESSION failed because two live product-behavior tests pinned package version 0.12.117. v0.12.119 changes release-control/test-harness wiring only: History/Reprint and Settings/Admin live behavior contracts are package-version independent, while release version/title checks remain dedicated metadata tests. Production bytes are carried forward unchanged. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); full historical regression PASS 152/152. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix

Engineering candidate cloned from rejected v0.12.117 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.117 Windows display scaling passed at 100/125/150%, including the new History/Reprint fixture, but One-Click REGRESSION failed because three live registry entries still executed v0.12.116 tests pinned to accepted baseline v0.12.115. v0.12.118 changes release-control/test-harness wiring only; the v0.12.117 History/Reprint product UI bytes are carried forward unchanged. Exactly three production paths remain authorized relative to v0.12.116: `src/index.html`, `src/ui.css`, and `src/renderer.js`. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); historical regression PASS 151/151. Windows One-Click and exact-package display scaling acceptance are pending.

# Handoff Instructions - v0.12.117

Use the v0.12.117 Source Candidate as the authoritative editable package. v0.12.115 is accepted and immutable. The v0.12.117 scope is Settings/Admin density and operator hierarchy with only `src/index.html`, `src/ui.css`, and `src/renderer.js` authorized as production changes. Do not promote without exact packaged Windows One-Click and 100/125/150 scaling evidence.
