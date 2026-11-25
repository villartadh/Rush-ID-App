# Rush ID Maker v0.12.105 — Display Scaling Foreground Verifier Timeout Hardening

**State:** ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING  
**Accepted baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**Production source change relative to v0.12.104:** none (63/63 `src/` files carried forward byte-for-byte)

## Abstract

v0.12.105 is a release-control hotfix for the Windows display-scaling evidence path. v0.12.104 correctly fixed protected-baseline loading and started the scaling session with baseline v0.12.101, but the 100% Rush ID Maker foreground proof did not complete because the helper PowerShell processes were killed by 15-second and 17-second outer process budgets before returning structured focus results. This release preserves exact-HWND OS verification, increases the cold-start/Add-Type process budget to at least 45 seconds, increases the per-scale app-smoke outer timeout to 180 seconds, and adds `SCALE-105-001` to exercise the effective process budget through a stubbed verifier call. No application production source is changed.

## Introduction

The v0.12.104 Windows scaling archive proved that the loader ReferenceError was resolved: the gate started, baseline metadata was v0.12.101, Windows 100% verification passed, and the LDC foreground/layout proof passed. Rush ID Maker then failed before Step 3 capture. The app report recorded timeout code 124 for both Verify and Focus helper processes, not a structured `FOREGROUND_VERIFY_FAILED` response. Because the PowerShell helper compiles its user32 interop type with `Add-Type`, cold-start overhead can exceed the previous outer process budget even though the in-script foreground verification timeout is only a few seconds.

## Methods

1. Clone the exact v0.12.104 Source Candidate non-destructively.
2. Preserve the historical minimum `Math.max(15000, verificationTimeoutMs + 12000)`.
3. Raise the effective default helper-process budget to `Math.max(45000, legacyMinimumMs)`.
4. Raise the per-scale Rush ID Maker smoke-process timeout from 90,000 ms to 180,000 ms.
5. Keep owner-focus/verify first and exact-HWND native fallback behavior unchanged.
6. Add `SCALE-105-001`, which invokes `verifyForegroundHandle()` with a stubbed process runner and proves the >=45,000 ms outer budget is actually supplied.
7. Run release-specific, historical, protected-source, LDC targeted/full, packaging, and fresh-extraction gates before Windows handoff.

## Results

- Preflight: PASS, 0 required failures, 4 expected non-Windows advisories.
- Release-specific suite: PASS; registry contains 46 required IDs and 8 release-specific commands.
- Full historical/current regression: PASS, 138/138 package test groups.
- Targeted LDC engineering session `LDC-20261002013900-D62D16`: PENDING HUMAN; 57/57 command results PASS; SETUP/REGRESSION/UI_AUTOMATION/CLEANUP/REPORT PASS; PDF_PRINT pending on the non-Windows engineering host.
- Full LDC engineering session `LDC-20261002013908-91F7FD`: PENDING HUMAN; 58/58 command results PASS; FULL_REGRESSION PASS (138/138); native Windows UI/PDF/scaling acceptance remains external.
- Protected production source: PASS against accepted v0.12.101; 63 expected/actual, 61 unchanged, exactly 2 carried-forward authorized UI files (`src/index.html`, `src/ui.css`), 0 failures.

The required Windows acceptance remains two-part: standard One-Click Automatic Test Gate plus Display Scaling Test All & Restore at 100/125/150%.

## Discussion

This hotfix does not relax foreground evidence. Internal Electron focus or screenshots alone still cannot pass the scaling gate. Windows must verify the exact Rush ID Maker HWND as foreground. The change only prevents the outer helper process from being killed before Windows can return a structured verification result on slower PowerShell/Add-Type startup paths.

## Conclusion

v0.12.105 is intended to remove a timing false-negative in the scaling evidence harness while preserving the accepted Step 3 UI and all production behavior. Promotion requires both Windows evidence sessions to pass.

## Recommendations / Acceptance Gate

- Standard One-Click: all six phases PASS, `AUTO-RPR-001` PASS, `AUTO-PDF-001` PASS.
- Display scaling: 100%, 125%, 150% PASS; baseline v0.12.101; primary fixture `frame-package-preset-management`; original scale restored; exact-HWND foreground proof PASS.
- Production protection: baseline v0.12.101, 61 unchanged + exactly 2 carried-forward authorized UI files, 0 failures.
- A new physical Epson print is not required because layout-engine, raster, print-engine, and printer-handoff production source are unchanged.
- After acceptance, the next documented roadmap item remains Settings/Admin density and operator hierarchy.
