# Rush ID Maker v0.12.106 Rejection Record

**Release:** v0.12.106 - Windows UI Automation + WGC Scaling Adapter  
**Status:** REJECTED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.101

## Evidence reviewed

The uploaded `sessions.zip` contained both required Windows sessions:

- Standard One-Click session `LDC-20261002031413-993A98`
- Display Scaling session `LDC-20261002031527-38EF24`

The standard One-Click gate passed all six phases with 59/59 command results PASS. `AUTO-RPR-001` and `AUTO-PDF-001` both passed.

The Display Scaling session correctly used baseline v0.12.101. At 100%, Windows scaling verification passed and exact-HWND Microsoft UI Automation verified the LDC HWND. WinApp CLI also wrote a valid exact-HWND PNG and exited 0. However v0.12.106 incorrectly required `payload.mode === "wgc"` from `ui screenshot --json`. The actual WinApp CLI 0.7.0 screenshot result contained filePath, width, height, processId, windowTitle, and hwnd, but no `mode` field, so the adapter produced `WGC_REQUIRED` and stopped before Rush ID Maker Step 3 capture.

## Root cause

The v0.12.106 adapter applied the documented `mode` result contract for **WinApp recording** to the **still-image screenshot** command. WinApp CLI v0.7.0 documents screenshot JSON as structured output for file path/dimensions, while capture `mode` is documented in the `ui record --json` result. Recording also has a fail-closed WGC-unavailable contract.

## Disposition

Do not patch v0.12.106 in place. v0.12.107 replaces acceptance-critical still screenshot capture with a short exact-HWND WinApp recording with frame artifacts. Acceptance requires explicit `mode: "wgc"` from the recording result.
