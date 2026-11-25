# Rush ID Maker v0.12.113
## Windows Acceptance Harness Packaging + Step 4 Fixture Navigation Hotfix

**Release state:** Engineering candidate - Windows acceptance pending
**Accepted immutable production baseline:** v0.12.101
**Immediate predecessor:** v0.12.112 - REJECTED / NOT ACCEPTED
**Rollback/reference:** v0.12.100

## Abstract
v0.12.113 repairs two acceptance-harness defects proven by v0.12.112 Windows sessions. The One-Click registry referenced a Step 4 regression file absent from the packaged Source Candidate, causing `MODULE_NOT_FOUND` while UI automation and Print-to-PDF passed. The display-scaling secondary fixture then loaded a synthetic photo and assumed Step 3 remained active; the application legitimately moved workflow state away from Step 3, leaving `#quantity` hidden. v0.12.113 adds registry file-existence validation and explicitly re-enters authoritative Step 3 after photo loading before quantity/add interactions. BOOT-112-001 and the genuine-readiness/zero-operator-ERROR contract remain intact. No new production `src/` change is authorized.

## Introduction
One-Click session `LDC-20261003230714-C13998` passed SETUP, UI_AUTOMATION (29/29), PDF_PRINT, CLEANUP, and REPORT, but REGRESSION failed because `registry-v0.12.112.json` named `tests/display-scaling-step4-diagnostic-coherence-v0.12.112.test.js`, which was absent from the package.

Display-scaling session `LDC-20261003230823-5F3905` verified 100% Windows scaling and exact-HWND UI Automation, then timed out filling `#quantity` because it was hidden after photo load changed authoritative workflow state.

## Methods
### Registry packaging consistency
`PKG-113-001` loads the v0.12.113 registry and verifies every command has a label/testFile and every referenced testFile exists in the packaged source tree.

### Secondary scaling fixture navigation
After `#file.setInputFiles(...)` and a successful Loaded state, the fixture now re-enters Step 3 through `window.enterWorkflowStep(3, { allowLocked: true })`, verifies Step 3 is authoritative, waits for `#quantity` and `#add` to be visible, creates the 2x2 x 6 package, continues normally into Step 4, and still requires production-generated readiness plus zero new `.severity-ERROR` rows.

### Protected production contract
Accepted v0.12.101 remains the production baseline. Only the already-authorized carried-forward `src/index.html` and `src/ui.css` differences remain; no new production `src/` change is allowed.

## Results
Local engineering validation is complete on the v0.12.113 working tree. The release-specific suite passes, including PKG-113-001, SCALE-113-001, BOOT-112-001, HIST-112-001, and the carried-forward SCALE-111 genuine-readiness/zero-operator-ERROR contract. Pilot preflight reports PASS with 0 required failures and 5 expected non-Windows/runtime advisories. Protected-production verification reports 61 accepted-baseline files unchanged, exactly 2 previously authorized carried-forward UI files (`src/index.html` and `src/ui.css`), and 0 failures. The full historical regression reports PASS for 146/146 package test groups. The final source-integrity inventory contains 1,162 tracked files and is regenerated after all release evidence and dossier updates. Fresh-extraction verification is required on the packaged Source Candidate before delivery. Windows acceptance remains pending until One-Click and Display Scaling Test All & Restore are run against that exact package.

## Discussion
Both predecessor failures are test/release-infrastructure defects. They do not justify modifying PrintEngine, LayoutEngine, raster generation, package placement, printer handoff, or Diagnostic Monitor semantics.

## Physical-print decision
Physical Epson print is not required because v0.12.113 makes no production print/layout/raster/printer-handoff change.

## Windows acceptance
1. One-Click: SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT all PASS.
2. Complete visual privacy review and create Support ZIP.
3. Display Scaling Test All & Restore: 100%, 125%, 150% all PASS.
4. Exact DPR 1.00 / 1.25 / 1.50, exact-HWND Microsoft WinApp UI Automation, WGC evidence.
5. Primary Step 3 fixture zero layout issues.
6. Secondary Step 4 production-generated `Ready to print`, Diagnostic Monitor `Ready`, zero new operator ERROR rows.
7. Original display scale restored.

## Promotion rule
Do not promote v0.12.113 from local engineering results alone. v0.12.101 remains the accepted immutable baseline until exact Windows evidence is independently audited and explicitly accepted.
