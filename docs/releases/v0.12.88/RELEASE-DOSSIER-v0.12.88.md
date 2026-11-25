# Rush ID Maker v0.12.88 Release Dossier

## Release identity and status

**Release:** v0.12.88  
**Name:** Bootstrap Preflight Version Wiring Hotfix  
**Status:** Engineering candidate - Windows startup + foreground-visible scaling acceptance pending  
**Accepted baseline:** v0.12.84  
**Rollback baseline:** v0.12.80  
**Prior failed candidate:** v0.12.87  
**Protected production behavior reference:** v0.12.69 Final UI Freeze / confirmed physical-print behavior

## Executive summary

v0.12.88 corrects a release-wiring defect discovered during the user's first Windows startup of v0.12.87. The v0.12.87 package itself correctly reported version 0.12.87 and included `tools/pilot-preflight-v0.12.87.js`, but `package.json` still routed both `pilot:preflight` and `pilot:preflight:full` to `tools/pilot-preflight-v0.12.86.js`. The bootstrap therefore stopped safely with `Application version - 0.12.87 (expected 0.12.86)` before Rush ID Maker or the foreground-visible scaling gate could run.

v0.12.88 changes no production `src/` file. It wires the bootstrap to a new current `pilot-preflight-v0.12.88.js`, synchronizes package and lockfile version metadata, creates the matching v0.12.88 Automatic Test Gate plan and dossier, and adds a durable regression that requires the launcher, package scripts, package/lockfile, preflight expectation, current dossier path and current automation plan to agree on one release version.

## Scope and protected contracts

Protected source baseline remains v0.12.84. The three operator-UI differences introduced in v0.12.86 remain the only authorized production differences from that accepted baseline:

- `src/diagnostics/monitor.js`
- `src/renderer.js`
- `src/ui.css`

v0.12.88 introduces **zero new production changes**. The 4x6 raster contract, 1800x1200 pixels at 300 DPI, Actual Size 100%, print handoff, photo-processing pipeline, package/layout behavior, History/Reprint, privacy, backup, and accepted foreground-scaling design remain protected.

## Problem statement and root cause

The v0.12.87 Windows bootstrap log shows:

- the candidate identified itself as v0.12.87;
- Node 24.21.0, Electron target/lock 44.2.0 and Playwright-core 1.63.0 passed runtime compatibility;
- Electron was installed when missing;
- the local YuNet/MODNet face engine installed successfully and model SHA-256 checks passed;
- bootstrap then executed `npm run pilot:preflight`;
- that npm script invoked `node tools/pilot-preflight-v0.12.86.js`;
- the old preflight expected 0.12.86 and rejected the actual package version 0.12.87;
- startup stopped safely before the application launched.

Root cause: release packaging advanced the candidate and created a v0.12.87 preflight, but the two package scripts used by the one-click bootstrap were not advanced from v0.12.86. Existing v0.12.87 engineering tests did not assert this bootstrap-to-current-preflight wiring, so the defect escaped packaging.

## Methods / implementation

1. Clone exact v0.12.87 distributed source into v0.12.88; preserve v0.12.87 unchanged as failed evidence.
2. Set package and package-lock root versions to 0.12.88 and release title to `Bootstrap Preflight Version Wiring Hotfix`.
3. Create `tools/pilot-preflight-v0.12.88.js` from the foreground-capable v0.12.87 preflight, with current v0.12.88 dossier/plan requirements.
4. Route `pilot:preflight` and `pilot:preflight:full` to the v0.12.88 preflight.
5. Create `tools/ldc/automation/plan-v0.12.88.json` carrying forward the v0.12.87 foreground-visible scaling contract.
6. Add `bootstrap-preflight-version-sync-v0.12.88.test.js` so launcher -> npm script -> current preflight -> package version -> package-lock -> current dossier -> current plan must remain synchronized.
7. Stabilize historical v0.12.87 tests so they verify immutable archived contracts instead of requiring v0.12.87 to remain the current package.
8. Run focused tests, preflight, complete historical regression, LDC targeted/full engineering gates, source-manifest verification, fresh extraction, archive integrity and Windows acceptance.

## Installation, update, and rollback

Keep v0.12.84 intact. Extract v0.12.88 into a separate new folder. Run `START-RUSH-ID-MAKER.bat`. The first-run bootstrap may install Electron and the local face/vision environment if absent. It must then execute the **v0.12.88** preflight and continue to LDC startup. If startup or Windows acceptance fails, preserve v0.12.88 evidence and return to the intact v0.12.84 accepted baseline. No data migration is introduced.

## Operator manual

1. Double-click `START-RUSH-ID-MAKER.bat` from the extracted v0.12.88 folder.
2. Confirm bootstrap no longer reports `expected 0.12.86` or invokes `pilot-preflight-v0.12.86.js`.
3. Confirm the LDC opens and displays Candidate v0.12.88, Accepted baseline v0.12.84, Rollback v0.12.80.
4. Run One-Click Automatic Test.
5. Run Test All & Restore. At every 100%, 125%, and 150% target, Windows Settings must yield; the LDC must visibly foreground; Rush ID Maker must visibly foreground; foreground verification must pass before evidence capture.
6. Confirm the original display scale is restored.
7. Review visual evidence, especially Recent activity deduplication and Print readiness layout.
8. Create the Support Archive and return the ZIP plus SHA-256 file for acceptance review.

## Testing strategy and actual results

Engineering verification requires:

- `npm run test:v0.12.88` focused release tests;
- `npm run pilot:preflight` and `npm run pilot:preflight:full` wired to v0.12.88;
- complete `npm test` historical regression;
- protected-source verification against accepted v0.12.84;
- targeted and full LDC engineering gates;
- source-manifest byte/SHA-256 verification;
- fresh extraction and rerun of focused/preflight checks;
- Windows one-click startup and native UI/PDF/scaling evidence.

Engineering targeted session: `LDC-20260929084351-910FF2`. Engineering full session: `LDC-20260929084425-7AA358`. Preflight passed with 0 required failures and 4 expected non-Windows runtime advisories. The full historical regression passed through v0.12.88. Native Windows results remain pending until the packaged candidate is run on the reference Windows machine.

## Automatic Test Gate and Print-to-PDF evidence

The v0.12.88 plan carries forward the v0.12.87 foreground-visible scale acceptance methodology and the established Electron journey plus exact 6x4 Print-to-PDF proof. Internal screenshots alone cannot satisfy native scale acceptance. Foreground OS verification remains mandatory. Print-to-PDF proves the software rendering path only and does not replace Epson physical-output validation when print-engine behavior changes; v0.12.88 does not change that behavior.

## Acceptance and remaining operator checks

v0.12.88 may be promoted only after all of the following pass on Windows:

- first-run bootstrap invokes the current v0.12.88 preflight and reaches LDC startup;
- One-Click UI/PDF gate passes;
- native 100%/125%/150% scale and DPR verification pass;
- Settings yields before evidence capture;
- exact LDC and Rush ID Maker foreground HWND verification passes at every scale;
- operator-visible dwell and visual review pass;
- original display scale restoration passes;
- support archive privacy/integrity passes.

## Privacy, diagnostics, and evidence handling

Normal App Status and LDC views remain plain-language. Complete sanitized technical logs, hashes, paths, traces and test details remain in protected evidence/report workflows. Support screenshots require local review before archival. No customer photo or credential is intentionally introduced into deterministic test fixtures.

## Known issues and limitations

- v0.12.87 is a failed startup candidate and must not be promoted.
- v0.12.88 Windows acceptance is pending until the exact packaged candidate completes first-run bootstrap and foreground-visible scaling.
- Windows may legitimately deny foreground activation; the gate must fail rather than fabricate visibility.
- Physical Epson/USB-camera checks remain separate higher-level gates and are not implied by automated PDF/scaling evidence.
- The bootstrap log's console glyph mojibake is cosmetic and is not part of this hotfix scope.

## Recovery and support

Operational recovery remains the intact v0.12.84 folder. Preserve the v0.12.87 startup log because it proves the wiring defect. Do not patch the extracted v0.12.87 folder in place. For v0.12.88 failure, create a Support-LDC archive if the LDC becomes available; otherwise preserve the bootstrap log and exact candidate ZIP/checksum.

## Traceability

| Requirement | Implementation | Verification |
| --- | --- | --- |
| BOOT88-01 Current bootstrap preflight | `package.json` `pilot:preflight` -> `pilot-preflight-v0.12.88.js` | `bootstrap-preflight-version-sync-v0.12.88.test.js` + Windows first run |
| BOOT88-02 Full preflight current | `pilot:preflight:full` -> v0.12.88 | same regression + engineering preflight |
| BOOT88-03 Current package/lock version | `package.json`, `package-lock.json` | sync regression |
| BOOT88-04 Current dossier/plan wiring | preflight + `plan-v0.12.88.json` | sync/documentation/packaging tests |
| BOOT88-05 No production behavior change | accepted v0.12.84 protected manifest | scoped-production-protection-v0.12.88 |
| SCALE87-CARRY | foreground-visible scaling methodology | v0.12.87 foreground tooling carried forward | LDC UI contract + Windows Test All & Restore |

## IMRAD technical report

### Introduction

A release candidate that cannot pass its own one-click startup gate cannot be accepted even if its feature-specific source tests pass. The v0.12.87 Windows run exposed a release-control synchronization defect between package version and bootstrap preflight routing.

### Methods

The exact distributed v0.12.87 source was inspected against the Windows bootstrap log. Package scripts, current preflight source, package/lock versions, automation plan, dossier paths and historical tests were traced. The repair was isolated to release-control/tooling files. A new cross-file synchronization regression was added and production source protection was retained.

### Results

The observed failure is reproducible from source: v0.12.87 `package.json` routed `pilot:preflight` to `pilot-preflight-v0.12.86.js`, which expects 0.12.86. The Windows log reported the resulting mismatch and stopped safely. v0.12.88 rewires the complete current preflight path and adds a durable regression designed to make this class of defect fail before packaging. Final engineering and Windows results are recorded separately rather than inferred.

### Discussion

The defect demonstrates that version synchronization must include executable release-control entry points, not only displayed metadata, dossiers and current preflight files. A current preflight file can exist yet remain unused if the bootstrap route is stale. The new regression treats the full route as one protected release contract.

## Conclusions and recommendations

v0.12.87 must remain failed/superseded. Validate v0.12.88 as the startup-wiring correction while preserving the foreground-visible scaling methodology and v0.12.86 operator UI changes. Promote only after exact-package Windows startup, UI/PDF, foreground-visible scale, restoration and support-integrity evidence pass.

## Checksums and evidence references

- v0.12.87 distributed source SHA-256: `d5fcfcb14a96d7dc76a2e349117155d62143c4511f4beaf8dc339cd3b70d4e10`.
- v0.12.87 Windows bootstrap failure: package 0.12.87 invoked `tools/pilot-preflight-v0.12.86.js` and failed `Application version - 0.12.87 (expected 0.12.86)`.
- v0.12.88 source/handoff SHA-256 values are generated only after final exact-byte packaging and fresh-extraction verification.
