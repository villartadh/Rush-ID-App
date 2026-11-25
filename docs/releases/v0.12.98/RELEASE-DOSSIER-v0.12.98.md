# Rush ID Maker v0.12.98 - History/Reprint Reliability & Separation

**Status:** ENGINEERING CANDIDATE - engineering gates PASS; Windows live UI/PDF acceptance pending  
**Accepted baseline:** v0.12.97  
**Rollback/reference:** v0.12.96  
**Production scope:** `src/renderer.js` only  
**Protected:** layout, print engines, photo processing, persistence stores, privacy/admin, Electron security, launcher, and accepted LDC evidence contracts.

## Abstract
v0.12.98 corrects a data-integrity defect in Rush ID Maker History/Reprint handling. The accepted application already routed Reprint through Step 3 - Frame & Package before printing, but it hydrated the historical job ID directly into mutable active state. Subsequent History, Photo Vault, framing, package, and print persistence could therefore target the original historical identity. The release introduces explicit separation between immutable `sourceJobId` and mutable `activeJobId`, adds a source-mutation guard, copies restored photo assets into the new working reprint identity, preserves reprint linkage in the job snapshot, and ensures returning-customer selection also creates a new working identity. The change is intentionally limited to `src/renderer.js`; accepted v0.12.97 layout/print/photo/persistence implementations remain byte-identical. Automated release-specific tests cover History non-destructiveness, Reprint identity separation, source-record/photo immutability, multiple linked reprints, missing-photo safety, Step 3 review, and v0.12.97 layout/print/PDF regressions. A new physical Epson acceptance is not required unless protected-source verification detects an unexpected print/layout production change.

## 1. Introduction
History is intended to review old jobs and start controlled reprints without rewriting the original job. Runtime evidence from prior accepted-era builds showed that Reprint correctly restored the job and routed the operator to Step 3, but the restored `jobId` remained the historical job ID. Later persistence therefore reused the source identity.

The v0.12.98 objective is reliability and separation only. It does not redesign History, package placement, image processing, printing, CRM, pricing, reporting, or retention policy.

## 2. Related Work / Prior Evidence
The accepted v0.12.97 baseline already protects a four-step workflow: Photo -> Review -> Frame & Package -> Print. Existing runtime regression verifies that restored Reprint cannot enter Step 4 before Step 3 review. v0.12.97 also established the accepted gap-aware Smart/Auto layout behavior and physical Epson reference case.

The new release builds on those accepted contracts rather than replacing them.

## 3. Methods
### 3.1 Non-destructive release method
1. Verify the exact v0.12.97 release/source dossier.
2. Extract v0.12.97 into an immutable reference tree.
3. Clone to a separate v0.12.98 working tree.
4. Compare production source against the accepted 63-file v0.12.97 hash oracle.
5. Authorize only `src/renderer.js` to differ.
6. Run targeted regressions before release metadata/package generation.

### 3.2 Identity model
Normal jobs retain their normal active job ID. Reprint uses:
- `sourceJobId`: selected historical job, read-only reference.
- `activeJobId`: new working job, required to differ from `sourceJobId`.
- `mode = REPRINT`.

All mutable History, Photo Vault, and normal print submission paths resolve the writable ID through the active working identity. A reprint context that attempts to persist using `sourceJobId` raises `REPRINT_SOURCE_MUTATION_BLOCKED`.

### 3.3 Reprint working copy
The source historical record is deep-cloned/frozen for reference. Restored source/processed assets are read from `sourceJobId`, while active-job asset flags begin false so the first persistence operation copies the restored bytes into `activeJobId`. Framing/package edits therefore modify only the working record.

### 3.4 Returning customer separation
“Use Customer” now creates a new working job ID rather than loading the historical job ID as active mutable state. The selected customer identity is preserved when the operator selects the new photo.

### 3.5 Automated tests
The v0.12.98 release registry contains 35 required IDs: HIST-001..004, RPR-001..022, LAYOUT-097-001..005, PRINT-BASE-001..002, and PDF-BASE-001..002. Release-specific counts are derived from the registry.

## 4. Results
### 4.1 Source verification
The uploaded v0.12.97 release dossier matched SHA-256 (grouped for layout) `70391eb67ebd5cd8744dc62150d343396 3ba85a074e4b41aa0ecdb9537875520`; ZIP integrity passed. Its internal source manifest contained 784 tracked files and all tracked file sizes/SHA-256 values matched after extraction.

### 4.2 Targeted regression status
Current engineering checks pass:
- legacy customer History contract;
- legacy framing/Reprint routing regression;
- runtime workflow/Reprint Step 3 regression;
- accepted v0.12.97 gap-aware layout regression;
- v0.12.98 History/Reprint isolation regression (26 named History/Reprint IDs accounted);
- v0.12.98 layout/print protection checks;
- v0.12.98 scoped production protection: 62 accepted v0.12.97 production files unchanged, only `src/renderer.js` authorized.

### 4.3 UI automation extension
The v0.12.98 Playwright plan adds an isolated `historyReprintRegression` action. On Windows it seeds test-only History/Photo Vault data in the run-owned userData sandbox, starts Reprint through the real UI, verifies a new active job ID, changes framing and package state, confirms the source history record/photo remain unchanged, verifies the active reprint linkage, checks the “Reprint of …” History relationship, and validates missing-photo operator guidance. The existing Print-to-PDF proof remains in the same plan.

### 4.4 Engineering gate results
- Targeted LDC session `LDC-20260930131309-935182`: 52/52 command results PASS. SETUP, REGRESSION, UI_AUTOMATION contract, CLEANUP, and REPORT PASS. PDF_PRINT remains pending because the live Windows Electron journey was not requested on this non-Windows engineering host.
- Full LDC session `LDC-20260930131947-7E740E`: 53/53 command results PASS. SETUP, REGRESSION, FULL_REGRESSION, CLEANUP, and REPORT PASS. The optimized historical runner executed the same package test list and reported 131/131 package test groups PASS.
- Protected production source PASS: 63 expected files, 62 byte-identical to accepted v0.12.97 and one authorized production change (`src/renderer.js`), with zero failures.
- Current source-manifest/package integrity is verified before packaging and is regenerated after final documentation/evidence synchronization.

### 4.5 Pending Windows acceptance
Native `UI_AUTOMATION` and `PDF_PRINT` are not applicable on the non-Windows engineering host. Promotion therefore remains blocked until the exact packaged candidate runs the v0.12.98 One-Click Automatic Test Gate on the Windows reference machine with `UI_AUTOMATION=PASS`, `PDF_PRINT=PASS`, cleanup/report reconciliation, and visual/privacy evidence review. A new physical Epson print is not required while protected print/layout production files remain byte-identical to accepted v0.12.97.

## 5. Discussion
The defect is an identity/lifecycle problem rather than a layout, print, or database-format problem. The safest correction is therefore at renderer working-state boundaries, before persistence calls, rather than modifying the accepted storage format or print engine. This keeps source protection strong and makes rollback straightforward.

The reprint audit relationship is persisted in the active job snapshot. Multiple reprints can therefore point to the same immutable source while having independent working IDs and copied photo assets.

## 6. Conclusion
v0.12.98 isolates History/Reprint working state from historical source identity while preserving the accepted four-step workflow and v0.12.97 print/layout behavior. The current implementation changes one production source file and adds release tooling/tests/documentation around that change.

## 7. Recommendations / Promotion Gate
Promote only if:

- exact candidate metadata is synchronized;
- all required registry tests PASS;
- full historical regression PASS;
- UI_AUTOMATION and PDF_PRINT PASS on Windows;
- cleanup leaves no automation fixtures outside isolated test data;
- source protection reports exactly one authorized production change (`src/renderer.js`);
- evidence/privacy review PASS.

No new physical Epson test is required if the above source-protection check proves print/layout production files remain byte-identical to accepted v0.12.97. If that condition is violated, stop promotion and reinstate targeted Epson acceptance.
