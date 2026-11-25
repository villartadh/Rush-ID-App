# Rush ID Maker v0.12.89 Release Dossier

## Release identity and status

**Release:** v0.12.89  
**Name:** Foreground Verifier PID Collision Hotfix  
**Status:** Engineering candidate - Windows foreground-visible scaling acceptance pending  
**Accepted baseline:** v0.12.84  
**Rollback baseline:** v0.12.80  
**Prior failed candidate:** v0.12.88  
**Protected production behavior reference:** v0.12.69 Final UI Freeze / confirmed physical-print behavior

## Executive summary

v0.12.89 fixes a deterministic PowerShell defect exposed by the user's v0.12.88 Windows foreground-visible scaling test. The standard v0.12.88 One-Click UI/PDF gate passed, but the separate scaling gate failed at the 100% foreground-verification step. The later failure session `LDC-20260929090428-ADC317` reported: `Cannot overwrite variable PID because it is read-only or constant.`

PowerShell variable names are case-insensitive, so the script-local `$pid` in `tools/ldc/foreground-window.ps1` collided with the built-in read-only `$PID` automatic variable. v0.12.89 renames that writable output variable to `$windowProcessId`, preserves the exact HWND verification design, and adds a durable regression that rejects future writable `$pid`/`$PID` use in the foreground verifier.

## Scope and protected contracts

Accepted source baseline remains v0.12.84. The three operator-UI differences introduced in v0.12.86 remain the only authorized production differences from that baseline:

- `src/diagnostics/monitor.js`
- `src/renderer.js`
- `src/ui.css`

v0.12.89 introduces **zero new production `src/` changes**. It changes only LDC/test/release-control files. The 4x6 raster contract, 1800x1200 pixels at 300 DPI, Actual Size 100%, print handoff, photo processing, package/layout logic, History/Reprint, backup/privacy behavior, Recent Activity deduplication and Print readiness layout remain protected.

## Problem statement and root cause

Three v0.12.88 Support-LDC archives were reviewed.

- `LDC-20260929085550-DDA1A8`: standard One-Click gate reached **READY FOR ACCEPTANCE**; SETUP, REGRESSION, UI_AUTOMATION, PDF_PRINT, CLEANUP and REPORT passed. UI journey passed 28/28 mapped steps and the exact 6x4 Print-to-PDF proof passed.
- `LDC-20260929090135-0DFB58`: foreground-visible scaling failed at 100% because LDC foreground verification timed out.
- `LDC-20260929090428-ADC317`: the repeat run exposed the deterministic foreground-verifier exception: `Cannot overwrite variable PID because it is read-only or constant.`

The screen recording beginning around 09:03:31 shows Windows Settings during the scale step and then the LDC visibly returning to the front. The gate still aborts before Rush ID Maker can be foreground-verified because the PowerShell foreground-verifier crashes while collecting the foreground process ID.

Root cause: `Get-WindowSnapshot` declared `[uint32]$pid = 0` and passed `[ref]$pid` to `GetWindowThreadProcessId`. In PowerShell, `$pid` is the same variable name as automatic `$PID`, which is read-only.

## Methods / implementation

1. Clone the exact distributed v0.12.88 source into v0.12.89 and preserve v0.12.88 evidence unchanged.
2. Rename the PowerShell output variable from `$pid` to `$windowProcessId` in `foreground-window.ps1`.
3. Preserve `GetForegroundWindow`, `SetForegroundWindow`, exact native HWND comparison, failure-on-denied-focus, and operator dwell behavior.
4. Add `foreground-verifier-pid-hotfix-v0.12.89.test.js` to reject writable `$pid`/`$PID` declarations/references and require the safe replacement variable.
5. Advance package/package-lock, current preflight, current Automatic Test Gate plan, dossier and release metadata to v0.12.89.
6. Stabilize v0.12.88 historical tests so they validate archived v0.12.88 contracts rather than requiring v0.12.88 to remain current.
7. Run focused regression, preflight, complete historical regression, LDC engineering gates, source-manifest verification, fresh extraction and Windows acceptance.

## Installation, update, and rollback

Keep v0.12.84 intact. Extract v0.12.89 to a new folder and run `START-RUSH-ID-MAKER.bat`. If the foreground-visible scaling gate still fails, preserve the Support-LDC evidence and return to v0.12.84. No data migration or print-engine change is introduced.

## Operator manual

1. Launch v0.12.89 with `START-RUSH-ID-MAKER.bat`.
2. Run One-Click Automatic Test.
3. Run Test All & Restore.
4. At 100%, 125% and 150%, Settings may appear only for scale selection; then LDC must visibly foreground, followed by Rush ID Maker visibly foregrounding long enough for operator inspection.
5. The scale cannot PASS unless native foreground HWND verification succeeds before evidence capture.
6. Confirm original scale restoration.
7. Review Recent Activity deduplication and Print readiness layout.
8. Create Support Archive and return ZIP + checksum; a screen recording remains useful for foreground proof.

## Testing strategy and actual results

Required engineering checks:

- `npm run test:v0.12.89`;
- current `npm run pilot:preflight`;
- full `npm test`;
- production protection against accepted v0.12.84;
- targeted and full LDC engineering gates;
- exact source manifest/hash verification;
- fresh extraction;
- Windows One-Click UI/PDF and foreground-visible 100/125/150 scaling.

Focused v0.12.89 regression passed. Current preflight passed with 0 required failures and 4 expected non-Windows runtime/model advisories. The complete historical regression chain passed through v0.12.89. Targeted LDC engineering session `LDC-20260929092352-77A9A4` and full engineering session `LDC-20260929092354-F93A9F` both completed with engineering phases PASS and overall `PENDING HUMAN` because Windows-native UI/PDF/foreground-visible scaling cannot be proven on this host.

The v0.12.88 Windows One-Click gate already proves that the bootstrap/preflight version-wiring repair works on the reference machine. v0.12.89 must still run its own packaged Windows gate because it changes the foreground verifier used by scaling acceptance.

## Automatic Test Gate and Print-to-PDF evidence

The established Electron/Playwright journey and exact 6x4 Print-to-PDF proof remain unchanged. v0.12.89 carries forward the rule that internal screenshots cannot substitute for foreground proof. The separate scaling gate must verify the actual native foreground HWND for both LDC and Rush ID Maker.

## Acceptance and remaining operator checks

Promote only if:

- One-Click UI/PDF gate passes;
- 100%, 125%, 150% Windows scaling is selected and verified;
- LDC foreground verification passes at each scale;
- Rush ID Maker foreground verification passes at each scale;
- operator-visible dwell occurs;
- visual evidence shows no clipping/overlap and Settings is not obstructing evidence;
- original scale restoration passes;
- support archive integrity/privacy passes.

## Privacy, diagnostics, and evidence handling

Operator UI remains plain-language. Full sanitized logs, HWND/process details, paths, hashes, traces and command output remain in protected support evidence. Visuals require operator privacy review before archival.

## Known issues and limitations

- v0.12.88 is not accepted because foreground-visible scaling failed before Rush ID Maker could be verified.
- Windows can legitimately deny foreground activation; the gate must report failure instead of fabricating PASS.
- The v0.12.88 preflight probes reported `settingsDisposition: yield-failed`; this is acceptable only if the subsequent exact foreground verification succeeds and Settings no longer obstructs the operator-visible window.
- Physical Epson output remains a separate hardware gate and is not re-required because no print-engine behavior changed.

## Recovery and support

Accepted recovery remains v0.12.84. Preserve v0.12.88 Support-LDC sessions as root-cause evidence. Do not patch v0.12.88 in place. If v0.12.89 fails, create a Support Archive and preserve the screen recording when available.

## Traceability

| Requirement | Implementation | Verification |
| --- | --- | --- |
| FG89-01 Do not overwrite PowerShell `$PID` | `$windowProcessId` in `foreground-window.ps1` | `foreground-verifier-pid-hotfix-v0.12.89.test.js` |
| FG89-02 Keep exact native HWND verification | existing `GetForegroundWindow` / `SetForegroundWindow` path | v0.12.87 contract + v0.12.89 focused test |
| FG89-03 Current release wiring | package/preflight/plan/dossier v0.12.89 | bootstrap sync test |
| FG89-04 No new production behavior change | accepted v0.12.84 protected manifest | scoped production protection |
| FG89-05 Foreground-visible scale acceptance | LDC -> app foreground at 100/125/150 | Windows Test All & Restore + recording/support evidence |

## IMRAD technical report

### Introduction

Foreground-visible display scaling was added because background window screenshots do not prove operator-visible usability. v0.12.88 reached the new gate but exposed a PowerShell automatic-variable collision in the foreground verifier.

### Methods

The three v0.12.88 Support-LDC sessions and the user's screen recording were reconciled. The latest failure JSON isolated the exception to `GetWindowThreadProcessId` output handling in `foreground-window.ps1`. Source inspection confirmed a writable `$pid` variable. The repair was limited to the verifier plus regression/release wiring.

### Results

The standard v0.12.88 One-Click UI/PDF gate passed, demonstrating that core app automation, PDF proof, bootstrap and protected production behavior remain healthy. The foreground-visible scaling gate failed before 125%/150% because foreground verification at 100% crashed. v0.12.89 removes that collision while retaining strict foreground proof.

### Discussion

The defect is analogous to any collision with PowerShell automatic variables: case-insensitive naming makes `$pid` unsafe even when written in lowercase. Durable tests should protect scripting-language reserved/automatic variables at the layer where the defect occurred.

## Conclusions and recommendations

Do not promote v0.12.88. Validate v0.12.89 as the narrow verifier hotfix. Promote only after exact packaged Windows evidence proves LDC and Rush ID Maker foreground visibility at all three scales and verified restoration.

## Checksums and evidence references

- v0.12.88 One-Click support session: `LDC-20260929085550-DDA1A8`.
- v0.12.88 foreground timeout session: `LDC-20260929090135-0DFB58`.
- v0.12.88 deterministic PID-collision session: `LDC-20260929090428-ADC317`.
- Failure text: `Cannot overwrite variable PID because it is read-only or constant.`
- v0.12.88 One-Click support ZIP SHA-256: `aa934056a9d2698d72cf0c607b68c539baa10ba76472779f8f0f7ee107576a42`; internal support inventory 743/743 matched.
- v0.12.88 foreground timeout support ZIP SHA-256: `1443c8bb1740663fc3916703a55d6e10e991154df40a3883143dd3404137027f`; internal support inventory 5/5 matched.
- v0.12.88 PID-collision support ZIP SHA-256: `6c53320fcb3ce6c5b05b154a26456fe57ea430f6c635769d73f9c3540888def3`; internal support inventory 5/5 matched.
- v0.12.89 engineering targeted session: `LDC-20260929092352-77A9A4`.
- v0.12.89 engineering full session: `LDC-20260929092354-F93A9F`.
- v0.12.89 source/handoff checksums are generated only after final exact-byte packaging and fresh-extraction verification.
