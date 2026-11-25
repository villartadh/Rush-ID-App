# Rush ID Maker v0.12.120 - Windows Acceptance Rejection Record

**Status:** REJECTED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.119

## Evidence audited

- One-Click session: `LDC-20261005010939-B795F4`
- One-Click support ZIP SHA-256: `cdfa1690acc56bbf253d8d4e60e09f608d83ca0e20067bf76087b7f19c24f21f`
- Display-scaling session: `LDC-20261005011049-0F70DE`
- Scaling support ZIP SHA-256: `1bd6c192d4d9e861bb7a888b2b75e429b7ff21eb0c3795dfca8cf0e8bdc3f3e3`

Both uploaded ZIPs matched their sidecars and passed CRC. The One-Click internal support manifest controlled 954 files and all 954 matched byte size/SHA-256. The scaling support manifest controlled 102 files and all 102 matched.

## Windows result

Display scaling PASS at 100% / 125% / 150%, exact DPR 1 / 1.25 / 1.5, exact-HWND WinApp UI Automation PASS, WGC PASS, all five fixtures issue count 0, genuine Step 4 `Ready to print · 1 sheet(s).`, App Status `Ready`, operator ERROR 0 -> 0, and original 100% restoration PASS.

One-Click REGRESSION PASS, SETUP PASS, CLEANUP PASS and REPORT PASS, but UI_AUTOMATION FAIL and PDF_PRINT FAIL/blocked. The single initiating failure was `AUTO-014F - Recent activity stays collapsed when App Status first opens` with error `Unsupported automation action: assertHidden`. The runner lacked a standalone `assertHidden` action even though the v0.12.120 plan used it. The remaining automation/PDF steps were blocked after the fail-closed automation stop.

## Decision

v0.12.120 is rejected as immutable evidence. Product/App Status layout evidence is retained as proven scaling evidence, but promotion is blocked by the One-Click automation-harness contract mismatch. The repair must roll forward in a new version; v0.12.120 is not edited in place.
