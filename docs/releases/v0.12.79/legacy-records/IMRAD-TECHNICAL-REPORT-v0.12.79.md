# Rush ID Maker v0.12.79
## Release Metadata Synchronization + Automatic Test Gate Hardening

### Abstract
This release corrects release-metadata drift discovered by the v0.12.78 Playwright/Electron end-to-end run. Although v0.12.78's one-click Automatic Test Gate passed 20 mapped Windows UI steps, its captured screenshots showed stale production release text. v0.12.79 centralizes the current release title in package metadata, exposes version/title through trusted Electron IPC, removes version-specific restore wording, and adds deterministic Playwright assertions for the exact visible release label and stale-text rejection. The accepted v0.12.77 production behavior remains the rollback baseline. Engineering focused tests, preflight, complete historical regression and LDC engineering gates pass; native Windows E2E acceptance remains pending.

## Introduction
Rush ID Maker is an offline-first Electron ID-photo workflow with protected photo processing, framing, package/layout, printing, History/Reprint, Admin/privacy, backup and diagnostic contracts. v0.12.78 proved that the LDC can run a correlated Playwright/Electron E2E session on Windows, but that evidence also exposed stale release metadata in the live UI. The v0.12.79 objective is to correct that defect and convert release consistency into a permanent automated acceptance contract.

## Methods
Development cloned the unaccepted v0.12.78 candidate while retaining accepted v0.12.77 as rollback. The change was scoped to release metadata and automation: package metadata became authoritative for the release title; trusted main/preload IPC supplies release info to the sandboxed renderer; restore-disabled wording became version-neutral; the LDC consumes the same package title; and the v0.12.79 Playwright plan asserts the exact header plus absence of stale prior-release wording. Production source protection compares against accepted v0.12.77 and authorizes five paths only. Focused tests, preflight, full historical regression, targeted/full LDC gates and reproducible packaging are required before Windows acceptance.

## Results
Focused v0.12.79 tests passed. Preflight reported zero required failures on the engineering host. The complete historical regression suite passed through v0.12.79. Protected production source reported 58 unchanged v0.12.77 files, five authorized release-metadata/automation paths and zero failures. Engineering Targeted session `LDC-20260928055259-A45883` and Full session `LDC-20260928055907-674C97` settled PENDING HUMAN with required engineering phases passing; live Playwright Electron automation is intentionally NOT APPLICABLE on the non-Windows engineering host. Engineering support archive SHA-256 is `44ab7f92c593d4fd3e3a7385ab2c8b98996c6d72a25b3d35e6ac6fc7f5ef1cdd`. Native Windows E2E release-metadata acceptance remains pending.

## Discussion
The v0.12.78 result demonstrates why E2E visual/runtime evidence is valuable: lower-level tests passed, yet the real application presented stale release text. v0.12.79 reduces future drift by using one package release title for LDC and app IPC and by asserting exact live text in Playwright. The framework still distinguishes software automation from native dialogs and physical-device proof. Print-to-PDF is planned as the normal automated print-pipeline layer; physical Epson + USB-camera validation remains a future higher-level hardware gate.

## Conclusion
v0.12.79 is engineering-verified but remains a candidate until the Windows Automatic Test Gate proves the live metadata assertions and the operator approves visual evidence.

## Recommendations
After acceptance, extend the E2E framework with deterministic Print-to-PDF/PDF inspection, then continue separately gated restore readiness. Retain USB-camera physical printer validation for future hardware-sensitive changes rather than routine releases.
