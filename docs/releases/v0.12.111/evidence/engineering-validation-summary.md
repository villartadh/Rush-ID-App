# Rush ID Maker v0.12.111 - Engineering Validation Summary

**Status:** ENGINEERING CANDIDATE - WINDOWS ACCEPTANCE PENDING  
**Accepted immutable baseline:** v0.12.101  
**Validation date:** 2026-10-03

## Root cause and repair

v0.12.110 entered the secondary Step 4 scaling fixture before a printable job existed. Production preview logic correctly logged an ERROR, then the fixture overwrote visible readiness DOM. v0.12.111 changes only the scaling-fixture path: it loads an isolated synthetic PNG through the existing file-input path, creates a normal 2 x 2 inch x 6 package through existing UI actions, continues to Print normally, and accepts readiness only when production preview/validation are genuinely ready and fixture preparation adds zero operator ERROR rows.

## Local engineering results

| Check | Result | Evidence / detail |
| --- | --- | --- |
| Pilot preflight | PASS | 0 required failures; 5 non-Windows/runtime advisories |
| v0.12.111 release-specific suite | PASS | `npm run test:v0.12.111` |
| Full historical regression | PASS | 144/144 package test groups |
| Protected production source | PASS | 61 baseline files unchanged + exactly 2 pre-existing authorized UI differences; 0 failures |
| First historical attempt | PRESERVED FAIL EVIDENCE | Exposed v0.12.110 metadata rollover harness issue; corrected without dropping `SCALE-110-001` behavior coverage |
| Windows One-Click gate | PENDING | Must run on exact packaged v0.12.111 bytes |
| Windows 100/125/150 scaling | PENDING | Must prove exact DPR/UIA/WGC/coherent Step 4 state and restore original scale |
| Windows Print-to-PDF | PENDING | Actual Windows PDF proof not claimed by this non-Windows engineering run |
| Physical Epson print | NOT REQUIRED | Production print/layout/raster/printer-handoff source is unchanged |

## Promotion rule

Do not promote v0.12.111 until the exact packaged bytes pass the Windows One-Click gate and Windows 100/125/150% scaling acceptance. The secondary fixture must show production-generated `Ready to print`, operator status `Ready`, and no new fixture-created operator ERROR rows.
