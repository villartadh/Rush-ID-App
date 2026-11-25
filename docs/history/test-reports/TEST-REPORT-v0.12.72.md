# Rush ID Maker v0.12.72 - Engineering Test Report

## Release
**Privacy/Admin Service Boundary & Recovery Hardening**

## Status
**Engineering verification: PASS. Windows/operator acceptance: PENDING HUMAN.**

## Baselines
- Accepted engineering baseline / rollback: **v0.12.71**.
- Accepted production/UI behavior baseline: **v0.12.69 Final UI Freeze**.
- Candidate: **v0.12.72**.

## Authorized production scope
Only these production files may differ from accepted v0.12.71:
1. `src/application.js`
2. `src/main.js`
3. `src/services/PrivacyOperationsService.js` (new)

Scoped source verification result: **53 unchanged baseline files + 3 authorized scoped changes + 0 failures**.

## Change-focused verification
| Test | Result | Purpose |
| --- | --- | --- |
| `privacy-operations-service-v0.12.72.test.js` | PASS | Admin authorization, asset-first deletion, fail-safe/partial cleanup, shared retention policy, auditable export, safe diagnostics. |
| `privacy-admin-boundary-v0.12.72.test.js` | PASS | Thin Electron IPC delegation while renderer/preload contracts remain stable. |
| `scoped-production-protection-v0.12.72.test.js` | PASS | Exactly three production changes are authorized; UI/layout/print source remains unchanged. |
| `ldc-ui-contract-v0.12.72.test.js` | PASS | LDC baseline/candidate identity, scoped protection, v0.12.72 regression commands and pending-human acceptance. |

## Historical regression
The complete project `npm test` suite passed through v0.12.72. Historical test maintenance was required in three places where old tests asserted mutable implementation location or wording rather than stable behavior:
- privacy retention/admin authorization tests now follow the application-service boundary;
- v0.12.70 LDC protected-source test preserves its historical artifact while permitting later explicitly authorized source changes;
- v0.12.70 LDC UI test anchors its release-specific physical-print statement to immutable v0.12.70 release notes rather than current gate wording.

No historical production contract was removed. Frozen framing, UI, layout, 4x6 raster, print, History/Reprint, sandbox/IPC and v0.12.69 CHECK/accessibility regression tests all passed.

## Preflight
`npm run pilot:preflight` result: **PASS required checks / 0 required failures**.

Clean engineering-container advisories remain for locally installed runtime/model components (Electron binary, YuNet and MODNet). These are first-run dependencies handled by the Windows launcher and are not source-integrity failures.

## Integrated LDC gates
### Targeted Gate
- Session: `LDC-20260927061522-34ED16`
- v0.12.69 frozen-contract regression: PASS
- v0.12.70 LDC foundation regression: PASS
- v0.12.71 Windows runner regression: PASS
- v0.12.71 single-launcher regression: PASS
- v0.12.72 privacy operations regression: PASS
- v0.12.72 privacy/admin boundary regression: PASS
- v0.12.72 scoped production protection: PASS
- v0.12.72 LDC UI contract: PASS
- cleanup/report: PASS
- Overall: **PENDING HUMAN**

### Full Gate
- Session: `LDC-20260927062304-95120C`
- All targeted phases: PASS
- Complete historical regression phase: PASS
- cleanup/report: PASS
- Overall: **PENDING HUMAN**

### Engineering support archive
- Archive: `rush-id-maker-v0.12.72-support-LDC-20260927062304-95120C.zip`
- SHA-256: `e7bbf64e42794860b6d3b54d4e912b63d05f1449a5047d984aaf6027a8e8c206`
- Creation/privacy/integrity path: PASS in engineering environment.

## Native/operator acceptance still required
Windows UAT must confirm:
1. one-click launcher opens v0.12.72 LDC/main app;
2. LDC shows 53 unchanged + 3 authorized changes + 0 failures;
3. Targeted Gate settles to PENDING HUMAN without error;
4. main production workflow opens normally;
5. Settings & administration -> Administrator access / Privacy & data management loads without runtime errors;
6. support archive + checksum are created.

A new physical print, 125%/150% scaling run, and v0.12.69 CHECK/Escape/override repeat are **not newly required** because the production UI/layout/print files are unchanged. Any observed regression in those inherited contracts remains blocking.

## Engineering conclusion
v0.12.72 is **ready for controlled Windows UAT**. It is not accepted or distributed for wider use until the user-supplied Windows evidence passes and a version-specific acceptance record is issued.
