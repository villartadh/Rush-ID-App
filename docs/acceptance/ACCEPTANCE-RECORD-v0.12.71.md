# Acceptance Record — Rush ID Maker v0.12.71

**Release:** v0.12.71 — LDC Windows Gate Reliability Hotfix + Single Launcher  
**Acceptance date:** 2026-09-27 (Asia/Manila)  
**Environment:** Windows 11 reference workstation  
**Status:** **ACCEPTED engineering/development-control baseline**  
**Production behavior baseline retained:** v0.12.69 Final UI Freeze

## Acceptance evidence
The operator completed the focused Windows gate after v0.12.70 was superseded for a Targeted Gate hang.

- Successful settled session: `LDC-20260927055241-D52193`
- Final Targeted Gate state: `PENDING HUMAN` after SETUP, REGRESSION, UI_AUTOMATION, CLEANUP and REPORT all passed.
- Protected production source at acceptance: v0.12.69 `src/`, 55/55 files, 0 failures.
- Support archive SHA-256: `cfb352fad1ebfe0a2320e5089b89fb08d24f19f12a75aa1dc781b4dc2dbb047c`
- Separate cancellation session also settled as `CANCELED` with cleanup/report evidence preserved.
- Screen evidence confirmed session ID/result/evidence path population, continued execution after the v0.12.69 PASS line, evidence-folder contents and support-archive creation.

## Decision
v0.12.71 is accepted as the engineering/tooling baseline. v0.12.70 remains rejected/superseded. v0.12.69 remains the accepted production/UI behavior baseline until a later product release intentionally changes production code and passes its own gates.

## Rollback
Keep an intact v0.12.71 folder/artifact for engineering rollback and an intact v0.12.69 accepted production/UI artifact for behavior comparison.
