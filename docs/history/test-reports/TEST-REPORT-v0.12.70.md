# Test Report — Rush ID Maker v0.12.70

**Release:** Local Development Control (LDC) Foundation  
**Engineering test date:** 2026-09-27  
**Accepted baseline:** v0.12.69  
**Candidate status:** **PENDING HUMAN**

## Engineering results

| Gate / test | Result | Evidence |
| --- | --- | --- |
| JS syntax checks for new LDC/test code | PASS | `node --check` on LDC/preflight/tests |
| v0.12.70 targeted tests | PASS | `npm run test:v0.12.70` |
| v0.12.69 frozen-contract regression | PASS | `npm run test:v0.12.69` |
| Pilot/LDC preflight (source-tree mode) | PASS, 0 required failures | 3 advisories: local YuNet, MODNet, Electron binary not installed in the Linux engineering container |
| Full historical regression | PASS | `npm test` through v0.12.70 |
| Integrated LDC Full Gate | PASS phases / overall PENDING HUMAN | Session `LDC-20260927043844-3B516B` |
| Protected accepted production source | PASS | 55/55 `src/` files hash-identical to v0.12.69; 0 failures |
| Gate cleanup | PASS | active session run-owned `temp/` removed and absence verified |
| Support archive creation | PASS | SHA-256 `bfe869d03aa7f28328b19329470a3a40d0924f2ced3d24c29b37cbf7f467c7e3` |
| Native Windows LDC acceptance | PENDING HUMAN | `UI-ACCEPTANCE-CHECKLIST-v0.12.70.md` |

## Full Gate phase report
Session: `LDC-20260927043844-3B516B`

- SETUP — PASS
- REGRESSION — PASS
- UI_AUTOMATION — PASS (source/security/native contract only)
- FULL_REGRESSION — PASS
- CLEANUP — PASS
- Overall — **PENDING HUMAN**

## Protected-production result
The LDC protected-source verifier compared the current candidate to the accepted v0.12.69 SHA-256 manifest. Expected files: 55. Actual files: 55. Hash failures: 0. This establishes that v0.12.70 engineering infrastructure did not change the production `src/` tree.

## Environment limitations
The engineering container did not contain the installed local YuNet/MODNet environment or Electron binary, so full `pilot:preflight:full` is not represented as a native Windows/full-runtime result here. The non-full preflight correctly reported these as advisories, not hidden PASS results. Windows operator testing is still required.

## Promotion status
**DO NOT promote yet.** Automated engineering gates are clean, but G5 remains pending until the Windows LDC UAT passes. v0.12.69 remains the accepted rollback baseline.
