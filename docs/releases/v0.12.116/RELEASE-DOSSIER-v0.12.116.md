# Rush ID Maker v0.12.116 - Settings/Admin Density + Operator Hierarchy

## Abstract
v0.12.116 is a narrowly scoped production-UI candidate cloned from accepted v0.12.115. It reorganizes Settings & administration for faster operator comprehension while preserving all Admin, privacy, backup, printing, layout, History/Reprint, and diagnostic semantics. The accepted v0.12.115 source contract contains 63 production files; exactly three paths are authorized to change: `src/index.html`, `src/ui.css`, and `src/renderer.js`. The release adds a compact operator guide, a denser Admin-access panel, protected-setting requirement badges, two-column collapsed Privacy/Backup summaries with full-width expansion, responsive single-column fallback, and visual Admin state styling. Display-scaling acceptance is expanded with a Settings/Admin WGC fixture at 100%, 125%, and 150%. Windows acceptance remains pending.

## Introduction
The accepted Settings drawer was functionally correct but visually flat. Administrator access occupied the full drawer width, Privacy and Backup were sequential disclosures without an explicit protected-action hierarchy, and operators had no immediate cue that normal ID jobs require no Settings changes. v0.12.116 addresses information density and hierarchy without changing protected operations.

## Methods
- Clone accepted v0.12.115; never edit the accepted package in place.
- Protect all 63 accepted production files and authorize only `src/index.html`, `src/ui.css`, and `src/renderer.js`.
- Preserve exact historical IDs, accessibility wiring, Settings description, Admin-before-Privacy order, privacy/backup disclosure classes, and backup restore-notice automation selector.
- Add SETTINGS-116-001 for structure/responsiveness, BASELINE-116-001 for accepted v0.12.115 baseline loading, SCALE-116-001 for the new Settings/Admin native-scaling fixture, and PKG-116-001 for registry file existence.
- Extend Windows scaling evidence with `settings-admin-operator-hierarchy` WGC capture and layout checks while preserving Step 3 and Step 4 fixtures.
- Require full historical regression, pilot preflight, source-manifest integrity, fresh-extraction verification, One-Click Windows acceptance, and 100/125/150 scaling acceptance before promotion.

## Results
Engineering validation PASS: targeted v0.12.116 suite PASS; pilot preflight PASS with 0 required failures and 5 expected non-Windows advisories; protected source PASS with 60 unchanged files, exactly 3 authorized Settings/Admin UI changes, and 0 failures; full historical regression PASS 149/149 package test groups. Evidence is recorded under `docs/releases/v0.12.116/evidence/`. Physical Epson printing is not required because print/layout/raster/printer-handoff files are outside the authorized change set.

## Discussion
The redesign intentionally avoids tabs or navigation state that would increase operator complexity. Routine guidance is visible immediately, protected areas remain collapsed until needed, and administrator authorization remains local and unchanged. The new scaling fixture makes the changed drawer itself an acceptance artifact instead of relying only on unrelated Step 3/Step 4 screenshots.

## Conclusion
v0.12.116 is an engineering candidate pending Windows acceptance. Promote only the exact packaged bytes after One-Click and Display Scaling Test All & Restore pass with the Settings/Admin hierarchy evidence clean at all three scales.

## Recommendations
Run the exact Source Candidate on Windows. Require all six One-Click phases PASS, then require 100%/125%/150% DPR 1.00/1.25/1.50, exact-HWND WinApp UI Automation, WGC evidence, Step 3 and Step 4 regression fixtures, the Settings/Admin hierarchy fixture with no clipping/overflow, and original-scale restoration. Physical Epson printing is not required for this release.
