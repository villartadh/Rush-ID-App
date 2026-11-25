# Rush ID Maker v0.12.72 — App Brief

## Release title
**Privacy/Admin Service Boundary & Recovery Hardening**

## Accepted starting point
- Accepted engineering baseline: **v0.12.71**
- Accepted production/UI behavior baseline: **v0.12.69**
- Superseded: **v0.12.70**
- Candidate: **v0.12.72**

## Problem
Privacy-sensitive job deletion, retention cleanup, export and startup cleanup were still implemented directly inside Electron `src/main.js` IPC handlers. This mixes application policy with OS/IPC plumbing, makes recovery/failure behavior harder to test, and increases the risk that future privacy/admin changes accidentally affect unrelated production paths.

## Authorized production change scope
Only these production files may differ from accepted v0.12.71:
1. `src/application.js`
2. `src/main.js`
3. `src/services/PrivacyOperationsService.js` (new)

Every other `src/` file remains hash-protected.

## Requirements
- **R072-01:** Admin authorization must be checked before protected privacy mutations.
- **R072-02:** Job deletion must remove photo assets before deleting the history record and must stop safely if asset deletion fails.
- **R072-03:** Manual and automatic retention cleanup must share one deterministic application-service implementation.
- **R072-04:** Retention cleanup must report partial failures instead of silently claiming complete success.
- **R072-05:** Export must create an auditable `export-manifest.json` describing exported/missing assets.
- **R072-06:** Export diagnostics must not log the operator-selected filesystem destination path.
- **R072-07:** Existing renderer/preload privacy/admin API and visible Settings workflow must remain unchanged.
- **R072-08:** UI, framing, layout, printing and Reprint production files must remain byte-for-byte unchanged.
- **R072-09:** LDC must enforce the explicit scoped-change manifest and block any out-of-scope production mutation.
- **R072-10:** Existing one-click launcher, cancellation, evidence and support-archive workflow must remain functional.

## Acceptance
Engineering tests and full regression must pass first. Windows acceptance then confirms the Targeted Gate settles normally, the main app opens through the LDC/launcher, and Settings → Administrator access / Privacy & data management loads without runtime errors. Physical printing is not newly required because all layout/print/UI production files are unchanged.
