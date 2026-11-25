# Fresh Install / Windows Acceptance - v0.13.0

Extract the exact Source Candidate to a fresh folder, run `START-RUSH-ID-MAKER.bat`, complete One-Click Automatic Test Gate, then run Display Scaling Test All & Restore. All six fixtures must pass at 100/125/150%, including `ai-photo-quality-inspector`.

# Fresh Install / Windows Acceptance - v0.12.121

Extract the v0.12.121 Source Candidate to a fresh folder, run `START-RUSH-ID-MAKER.bat`, require all six One-Click phases PASS, then run Display Scaling Test All & Restore at 100/125/150%. Upload both support ZIPs plus sidecars for promotion audit.

# v0.12.120 Fresh Install / Windows Acceptance

Use the exact v0.12.120 Source Candidate ZIP. Fresh-extract it, run `START-RUSH-ID-MAKER.bat`, then run One-Click Automatic Test Gate and Display Scaling Test All & Restore. Do not reuse an older extracted folder.

## v0.12.119 — One-Click Live Behavior Contract Version-Independence Hotfix

Engineering candidate cloned from rejected v0.12.118 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.118 scaling passed at 100/125/150 with all four fixtures clean, but One-Click REGRESSION failed because two live product-behavior tests pinned package version 0.12.117. v0.12.119 changes release-control/test-harness wiring only: History/Reprint and Settings/Admin live behavior contracts are package-version independent, while release version/title checks remain dedicated metadata tests. Production bytes are carried forward unchanged. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); full historical regression PASS 152/152. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix

Engineering candidate cloned from rejected v0.12.117 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.117 Windows display scaling passed at 100/125/150%, including the new History/Reprint fixture, but One-Click REGRESSION failed because three live registry entries still executed v0.12.116 tests pinned to accepted baseline v0.12.115. v0.12.118 changes release-control/test-harness wiring only; the v0.12.117 History/Reprint product UI bytes are carried forward unchanged. Exactly three production paths remain authorized relative to v0.12.116: `src/index.html`, `src/ui.css`, and `src/renderer.js`. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); historical regression PASS 151/151. Windows One-Click and exact-package display scaling acceptance are pending.

# Rush ID Maker v0.12.117 Fresh Install / Windows Acceptance

1. Extract the exact v0.12.117 Source Candidate into a fresh folder.
2. Double-click `START-RUSH-ID-MAKER.bat`.
3. Run One-Click Automatic Test Gate; require SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS.
4. Create the support archive.
5. Run Display Scaling -> Test All & Restore; require 100/125/150% PASS including Settings/Admin hierarchy WGC evidence and original scale restoration.
6. Do not run `npm audit fix` during acceptance.

Physical Epson print is not required because print/layout/raster/printer-handoff source files are unchanged.
