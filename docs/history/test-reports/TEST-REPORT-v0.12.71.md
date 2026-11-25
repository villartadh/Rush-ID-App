# Rush ID Maker v0.12.71 - Engineering Test Report

## Candidate
v0.12.71 - Windows LDC Gate Reliability Hotfix + Single Launcher

## Accepted rollback
v0.12.69

## Confirmed predecessor failure
v0.12.70 Windows Targeted Gate could remain RUNNING after the v0.12.69 regression printed PASS.

## Results
| Test | Result |
| --- | --- |
| Protected v0.12.69 `src/` hash verification | PASS - 55/55, 0 failures |
| `ldc-windows-runner-v0.12.71.test.js` | PASS |
| `single-launcher-v0.12.71.test.js` | PASS |
| `ldc-ui-contract-v0.12.71.test.js` | PASS |
| v0.12.70 historical LDC contracts | PASS |
| `pilot-preflight-v0.12.71.js` required checks | PASS |
| Complete `npm test` through v0.12.71 | PASS |
| Integrated Targeted Gate | PENDING HUMAN after automated phases PASS |
| Integrated Full Gate | PENDING HUMAN after automated phases PASS |
| Support archive generation / privacy / hash | PASS |
| Native Windows gate-settlement UAT | PENDING HUMAN |
| Native one-click launcher UAT | PENDING HUMAN |

## Integrated evidence
Latest engineering full-gate session: `LDC-20260927052006-816B89`.

## Interpretation
All source-level and automated regression gates pass. The release is **not accepted** until Windows UAT demonstrates that the exact reported hang no longer reproduces and that the one-click launcher starts the environment correctly.
