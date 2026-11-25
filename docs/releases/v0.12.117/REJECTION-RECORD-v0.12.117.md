# v0.12.117 Rejection Record

**Status:** REJECTED / NOT ACCEPTED

## Windows evidence

- One-Click session: `LDC-20261004134236-6DACE3`
- One-Click support SHA-256: `a67eef7bf006e27ac0475abcf013b9701903fe14a5cd86adfc5b106ecb2b5cba`
- Display-scaling session: `LDC-20261004134424-FFABFE`
- Display-scaling support SHA-256: `f7f8a02e8d4a8157eea3acba899e76e107d79f723720954613b37d9f121d0e52`

## Decision

One-Click SETUP, UI_AUTOMATION, PDF_PRINT, CLEANUP and REPORT passed, including 37/37 Electron automation steps and exact one-page 6x4 Print-to-PDF proof. REGRESSION failed because three live registry commands invoked v0.12.116 baseline tests that still expected accepted baseline `0.12.115`, while the correct current accepted baseline is `0.12.116`.

The separate display-scaling session passed at 100/125/150% with exact DPR 1/1.25/1.5, exact-HWND WinApp UI Automation, WGC evidence, zero issues for Step 3, Step 4, Settings/Admin and History/Reprint fixtures, genuine `Ready to print · 1 sheet(s).`, Diagnostic Monitor `Ready`, operator ERROR count 0 -> 0, and successful restoration to 100%.

The History/Reprint product/UI change is therefore preserved for the next candidate, but v0.12.117 itself is not promoted because the One-Click gate was not fully green.
