# Rush ID Maker v0.12.103 - Display Scaling Baseline + Step 3 Evidence Hotfix

## Release identity and status
- **Release:** v0.12.103
- **State:** Engineering candidate - Windows One-Click + corrected scaling acceptance pending
- **Accepted baseline:** v0.12.101
- **Rollback/reference:** v0.12.100
- **Supersedes candidate:** v0.12.102 (rejected)
- **Production source delta vs v0.12.102:** zero additional production changes
- **Cumulative authorized production paths vs accepted v0.12.101:** `src/index.html`, `src/ui.css`

## Executive summary
v0.12.103 preserves the v0.12.102 Step 3 Frame & Package hierarchy exactly and fixes the evidence path that prevented acceptance. The Windows scaling runner no longer hard-codes baseline v0.12.90; it derives the live protected baseline (v0.12.101). The display-scaling smoke fixture now captures Package presets, expanded Manage presets, and the Sheet layout disclosure at 100/125/150% instead of the older Step 4 Print readiness fixture.

## Scope and protected contracts
No new `src/` change is authorized relative to v0.12.102. Production protection remains 63 files total: 61 unchanged from v0.12.101 and exactly two cumulative authorized Step 3 UI changes (`src/index.html`, `src/ui.css`). Layout engine, raster, print engine, printer handoff, History/Reprint, photo processing, persistence, privacy/admin, and security remain protected.

## Problem statement and root cause
The v0.12.102 scaling session `LDC-20261001131704-62061F` passed 100/125/150% layout checks but its report baseline was stale (`0.12.90`) and its application smoke screenshot exercised Step 4 Print readiness rather than the changed Step 3 UI. `MANIFEST.json` also retained a stale release-title value. Under the project release discipline, these evidence/identity mismatches block acceptance even when the visible scaling run appears healthy.

## Methods / implementation
1. Replaced the hard-coded display-scaling baseline with `loadProtectedManifest().acceptedBaseline`.
2. Replaced the display smoke presentation fixture with Step 3 Frame & Package evidence.
3. At every real Windows scale, Standard mode is selected, Step 3 is presented, Manage presets is expanded, Sheet layout remains visible as a disclosure, and key controls are measured for visibility/overflow/clipping.
4. Synchronized package, lockfile, MANIFEST, plan, registry, preflight, LDC status, documentation, and full-regression wiring to v0.12.103.
5. Added `SCALE-103-001` and `SCALE-103-002`.

## Testing strategy and actual results
Engineering-host evidence is clean before Windows acceptance:
- Targeted LDC session `LDC-20261001133841-CC997D`: 55/55 command results PASS; SETUP/REGRESSION/UI_AUTOMATION/CLEANUP/REPORT PASS; PDF_PRINT remains pending on the non-Windows engineering host.
- Full LDC session `LDC-20261001133909-DDA068`: 56/56 command results PASS; FULL_REGRESSION PASS; Windows-native UI/PDF phases are not applicable on this host.
- Full historical/current regression: 136/136 package test groups PASS.
- Protected production source: 63 expected/actual, 61 unchanged from accepted v0.12.101, exactly two cumulative authorized UI paths (`src/index.html`, `src/ui.css`), 0 failures.

Required Windows acceptance consists of two evidence cells: (a) the standard One-Click Automatic Test Gate with all six phases PASS including `AUTO-RPR-001` and `AUTO-PDF-001`; and (b) corrected 100/125/150% scaling evidence whose session baseline is v0.12.101 and whose app fixture is `frame-package-preset-management`.

## Windows acceptance requirements
- One-Click: SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS.
- Scaling: 100%, 125%, 150% all PASS and original scale restored.
- Scaling report baseline must be `0.12.101`, never `0.12.90`.
- Step 3 evidence must show Package presets, Load preset, expanded Manage presets, Save/Delete management, and Sheet layout without clipping/overlap.
- Production protection: 63 total / 61 unchanged / exactly two authorized UI paths / 0 failures.
- A new physical Epson print is not required because print/layout engine production source is unchanged.

## IMRAD technical report
### Introduction
The release repairs evidence truthfulness required to accept the Step 3 operator-efficiency UI.

### Methods
Exact-source inspection of the v0.12.102 candidate and Windows scaling support archive was used to trace the stale baseline and wrong smoke fixture. Changes are restricted to LDC/test/release-control files.

### Results
Engineering verification passes: targeted 55/55 commands, full 56/56 commands, full historical/current regression 136/136 groups, and protected production source 61 unchanged + exactly two authorized UI paths with zero failures. Windows One-Click and corrected 100/125/150% scaling evidence remain the acceptance gate.

### Discussion
A passing visual scaling cycle is insufficient when the report identifies the wrong accepted baseline or exercises the wrong changed UI. v0.12.103 makes release metadata and visual evidence describe the same candidate and protected baseline.

## Conclusions and recommendations
Do not accept v0.12.102. Test v0.12.103 with both the standard One-Click gate and corrected scaling gate. After v0.12.103 acceptance, return to the documented roadmap and review Settings/Admin density as the next UI-debt item.
