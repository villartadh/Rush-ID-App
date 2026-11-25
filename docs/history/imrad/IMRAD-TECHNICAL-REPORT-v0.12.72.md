# Rush ID Maker v0.12.72 - Technical Project Report

## Title
**Rush ID Maker v0.12.72: Privacy/Admin Service Boundary and Recovery Hardening**

## Abstract
Rush ID Maker v0.12.72 hardens privacy-sensitive operations without redesigning the accepted ID-photo workflow. The prior accepted engineering baseline, v0.12.71, retained deletion, retention cleanup, customer/job export, and startup retention orchestration inside Electron main-process IPC handlers. This mixed application policy with operating-system/IPC plumbing and made failure recovery harder to test independently. The release introduces `PrivacyOperationsService` as a single application-service boundary for protected privacy mutations. Administrator authorization is enforced before protected changes; job deletion removes photo assets before history metadata; asset-removal failure stops destructive progression; partial cleanup is explicitly reported; manual and automatic retention share one policy path; and export creates an audit manifest while diagnostic logs omit the selected destination path. Only three production files are authorized to change. A scoped SHA-256 verifier confirms 53 accepted baseline files remain unchanged and zero out-of-scope mutations exist. Focused tests, source preflight, the complete historical regression suite, integrated Targeted Gate, integrated Full Gate, cleanup, and support-archive creation passed in the engineering environment. Windows operator acceptance remains pending and is not inferred from automated results.

## 1. Introduction
### Background of the study
Rush ID Maker is an offline-first Electron desktop application for creating and printing ID-photo packages. Earlier releases established physically tested 4x6 output, local face/background processing, persistent job history, encrypted photo storage, administrative controls, a frozen production UI, and an engineering Local Development Control (LDC). v0.12.71 was accepted as the engineering baseline after its Windows gate-runner hotfix and single launcher passed operator testing.

### Statement of the problem
Privacy-sensitive operations were still partly orchestrated directly in `src/main.js`. IPC handlers performed policy-level sequencing for deletion, data retention, export, and startup cleanup. This made the main process responsible for both transport and application decisions, increasing coupling and making recovery/failure behavior less independently testable.

### General objective
Harden the privacy/admin application boundary and recovery behavior while preserving the accepted Rush ID Maker production workflow and print contracts.

### Specific objectives
1. Centralize protected privacy operations behind a testable application service.
2. Require administrator authorization before protected privacy mutations.
3. Make destructive deletion and retention operations fail safely and report partial outcomes accurately.
4. Produce auditable export metadata without logging operator-selected destination paths.
5. Preserve renderer, preload, UI, layout, print, and Reprint contracts outside the authorized change scope.
6. Enforce the release scope with hash-based source protection and regression gates.

### Scope and limitations
The authorized production change scope is limited to `src/application.js`, `src/main.js`, and new `src/services/PrivacyOperationsService.js`. The release does not intentionally alter photo import, YuNet/MODNet processing, framing, Auto Frame, PASS/CHECK/ADJUST quality logic, package layout, 4x6 raster generation, printing, History/Reprint UI, Settings UI, preload API, renderer workflow, or CSS. Windows runtime acceptance is pending. No new physical-print claim is made by this release.

## 2. Review of Related Systems and Engineering Basis
The project uses layered application boundaries: UI/presentation, Electron/OS adapters, application services, domain/persistence components, deterministic engines, and diagnostics. This release applies that existing architecture more consistently to privacy/admin workflows. It also follows the project's ordered G0-G7 gates, versioned traceability, regression-first defect policy, explicit pending-human status, scoped source protection, diagnostic evidence, and separate source/handoff/support artifacts.

Privacy-sensitive operations require both authorization and recoverability. Deleting a job that still has photo assets can leave orphaned sensitive files; deleting metadata before an asset-removal failure can also make recovery harder. The implemented sequence therefore attempts vault removal before history deletion and stops when the first destructive prerequisite fails. Retention cleanup reports partial failures instead of translating incomplete work into success. Export produces an explicit manifest describing which assets were included or unavailable.

## 3. Methods
### Baseline and change control
Development started from accepted v0.12.71. v0.12.69 remains the accepted production/UI behavior reference. A v0.12.71 SHA-256 production manifest is used as the source baseline. The candidate allows only three production changes; all other production files must hash-match the accepted baseline.

### Service-boundary implementation
A new `PrivacyOperationsService` receives `PrivacyService`, `AdminService`, `HistoryService`, `PhotoVaultService`, diagnostic logger, export-directory chooser, file/path adapters, and time provider by dependency injection. This keeps Electron-native folder selection at the adapter boundary while allowing the application policy to be tested without a live Electron dialog.

Implemented operations include:
- `saveSettings(settings, adminToken)` with administrator authorization;
- `deleteJob(jobId, adminToken)` using asset-first deletion and explicit partial-delete reporting;
- `deletePhotoAssets(jobId, adminToken)` for protected asset removal;
- `runRetentionCleanup(days, adminToken)` for authorized manual cleanup;
- `runAutomaticRetentionCleanup()` using saved policy and the same cleanup implementation;
- `exportJob(jobId, adminToken)` producing `job.json`, available photo assets, and `export-manifest.json`.

### IPC integration
Existing renderer/preload channel names were retained. Electron main-process handlers now delegate privacy/admin policy to `application.privacyOperations`, while `main.js` supplies the native folder chooser. Startup retention cleanup also delegates through the service.

### Failure and recovery design
The release distinguishes complete success, blocked failure, and partial completion. Photo-vault deletion failure prevents history deletion. If history deletion fails after assets were removed, the result explicitly reports partial deletion. Retention cleanup reports matched/deleted jobs, removed photo assets, and failure count. Unsupported retention intervals are rejected. Automatic cleanup safely no-ops when disabled.

### Diagnostics and privacy
Export diagnostics record operation status and counts rather than the selected filesystem destination. LDC interaction evidence continues to exclude printable keys, typed values, clipboard contents, credentials, secrets, and customer images by design.

### Test design
Focused tests cover authorization, deletion sequencing, retention policy, partial failures, export manifest behavior, diagnostic path redaction, IPC delegation, scoped source protection, and LDC contract. The full historical suite verifies inherited workflow, layout, print, history, security, sandbox, accessibility, quality and engineering-control contracts. Integrated Targeted and Full Gates verify evidence-session creation, cleanup and report settlement.

## 4. Results
### Scoped source integrity
The candidate contains **53 unchanged accepted baseline files, 3 authorized scoped production changes, and 0 protection failures**. Renderer UI, preload, CSS, layout/print engines, framing, History/Reprint UI and other out-of-scope production files remain unchanged.

### Focused verification
All four v0.12.72 release-specific tests passed: privacy operations, privacy/admin boundary, scoped production protection, and LDC UI contract.

### Full regression
The complete `npm test` suite through v0.12.72 passed. Historical tests that had been coupled to old implementation location or current wording were updated to protect stable behavior and immutable historical release evidence instead. No accepted production behavior was removed to obtain a green suite.

### Preflight and integrated gates
Source preflight completed with zero required failures. Clean-container advisories for locally installed Electron/YuNet/MODNet components remain expected first-run dependencies. Targeted Gate session `LDC-20260927061522-34ED16` passed all automated phases and settled **PENDING HUMAN**. Full Gate session `LDC-20260927062304-95120C` additionally passed the complete historical suite and also settled **PENDING HUMAN**.

The engineering support archive for the Full Gate was generated successfully with SHA-256 `e7bbf64e42794860b6d3b54d4e912b63d05f1449a5047d984aaf6027a8e8c206`.

### Pending result
Native Windows/operator UAT remains pending. Therefore v0.12.72 is a candidate ready for UAT, not an accepted baseline.

## 5. Discussion
Moving privacy policy from IPC callbacks into an application service improves separation of concerns, deterministic testing, and recovery reasoning. The most consequential behavioral improvement is explicit sequencing and partial-failure reporting for destructive operations. The release avoids expanding its risk surface by leaving renderer, layout, print and frozen UI files untouched and proving that constraint with hashes rather than assumption.

The scoped-protection model is more appropriate than the earlier all-source-immutable model once product development resumes after a UI freeze. It permits declared changes while turning any unrelated mutation into a blocking test failure. This supports continued product evolution without weakening the accepted print/UI contracts.

Automated evidence cannot prove Windows visual/runtime behavior or user-controlled environment conditions. The candidate therefore remains PENDING HUMAN until the operator confirms the LDC summary, Targeted Gate, main-app smoke, Settings privacy/admin screen, and support-archive creation on the reference Windows machine.

## 6. Conclusions
v0.12.72 successfully centralizes privacy/admin orchestration, strengthens destructive-operation recovery semantics, adds auditable export manifests, and preserves all out-of-scope production source. Engineering verification is complete with zero scoped-source failures and full historical regression passing. The release is technically ready for controlled Windows acceptance but must not be promoted before the versioned UAT evidence is reviewed.

## 7. Recommendations
1. Run UAT-072-01 through UAT-072-06 on the Windows reference machine.
2. Do not use real customer data for destructive acceptance steps; deletion/export mutation paths are already covered by disposable automated fixtures.
3. Preserve v0.12.71 as rollback until v0.12.72 is accepted.
4. Preserve the v0.12.72 support archive/checksum and issue a version-specific acceptance record after UAT.
5. Continue future product work from the accepted baseline using the same explicit source allowlist and regression-gate discipline.

## References
Project references use the Rush ID Maker source repository, versioned release records, test reports, acceptance records, architecture documentation, and the account-wide Strict App Development Discipline v1.5.0. No external empirical performance or user-study claims are introduced in this release report.

## Appendix A - Engineering evidence
- `docs/TEST-REPORT-v0.12.72.md`
- `TRACEABILITY_MATRIX.md`
- `UI-ACCEPTANCE-CHECKLIST-v0.12.72.md`
- `docs/ACCEPTANCE-RECORD-v0.12.71.md`
- Full Gate session `LDC-20260927062304-95120C`
- Engineering support SHA-256 `e7bbf64e42794860b6d3b54d4e912b63d05f1449a5047d984aaf6027a8e8c206`
