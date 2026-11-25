# Rush ID Maker v0.12.87 Release Dossier

## Release identity and status

**Release:** v0.12.87  
**Title:** Foreground-Visible Display Scaling Acceptance Hotfix  
**State:** Engineering candidate - acceptance-methodology correction  
**Accepted baseline:** v0.12.84  
**Rollback baseline:** v0.12.80  
**Frozen UI / physical-print behavior reference:** v0.12.69  
**Prior candidate not promoted:** v0.12.86

v0.12.86 support session `LDC-20260929071133-A17804` verified real Windows 100%, 125%, and 150% scaling, matching DPR/layout checks and restoration to 100%. However, the operator's screen recording showed Windows Settings remained in the foreground during the actual scale-change interval. The internal Electron screenshots therefore proved window content but did not prove that the operator could see Rush ID Maker at each scale. v0.12.86 is preserved as evidence and is not promoted.

## Executive summary

v0.12.87 corrects the native display-scaling acceptance method. Windows Settings may appear only while selecting a scale. After the requested scale is independently verified, Settings must yield, the LDC must be verified as the actual Windows foreground window, and then Rush ID Maker must be verified as the actual foreground window. Each foreground-verified window remains visible briefly so the operator can observe the real scaled UI before evidence is captured.

A per-scale PASS now requires all of the following: Windows scale verification, expected DPR, LDC foreground proof, LDC layout checks, Rush ID Maker foreground proof, Rush ID Maker layout checks, and subsequent restoration. Internal `capturePage()` or Playwright screenshot output cannot substitute for OS foreground proof.

The v0.12.86 operator-status deduplication and Print-readiness layout changes are carried forward unchanged. No new production photo, framing, package/layout, raster, PDF, printing, History/Reprint, privacy, backup, or persistence behavior is introduced.

## Scope and protected contracts

In scope:
- make Windows Settings yield after each Probe/Set operation;
- verify the exact native HWND against Windows `GetForegroundWindow`;
- verify the LDC foreground before LDC evidence capture;
- minimize/yield the LDC while the Rush ID Maker test instance is shown;
- verify the Rush ID Maker foreground before its scaled Print-readiness evidence is accepted;
- hold the foreground-verified app visible long enough for operator observation;
- verify the LDC foreground again after restoration;
- record foreground status in JSON/Markdown evidence and fail the scale when proof is missing;
- update LDC operator messaging so the operator knows when to look at each window.

Protected production baseline: v0.12.84. The same three v0.12.86 production paths remain authorized differences: `src/diagnostics/monitor.js`, `src/ui.css`, and `src/renderer.js`. v0.12.87 does not modify those files further. All other accepted v0.12.84 production files remain byte-identical.

Out of scope: print engine/raster generation, physical dimensions, DPI, margins, orientation, Windows printer handoff, photo processing, framing, package/layout calculations, History/Reprint, application-data restore, privacy/Admin behavior, and physical Epson output.

## Problem statement and root cause

The v0.12.86 scaling gate treated a correctly captured Electron window image plus DPR/layout measurements as sufficient visual evidence. Electron `webContents.capturePage()` and Playwright page screenshots can capture a window's contents even when another top-level Windows application covers that window. As a result, Windows Settings could remain visibly in front while the gate still collected apparently valid Rush ID Maker screenshots.

The missing contract was an operating-system-level foreground assertion. The gate requested focus but did not compare the exact application HWND to Windows' actual foreground HWND before accepting evidence. The user's screen recording exposed this gap.

## Methods / implementation

1. Preserve accepted v0.12.84 and all v0.12.86 source/support/video evidence unchanged.
2. Add `foreground-window.ps1` using Win32 `GetForegroundWindow`, `SetForegroundWindow`, window visibility and process/title inspection.
3. Add `foreground-verifier.js` to convert Electron native window handles and invoke the Windows verifier with structured evidence.
4. Update the Windows Settings UIA adapter so Settings closes when test-opened or minimizes when already open; record the disposition.
5. After each target scale is verified, foreground the LDC, verify the exact HWND and dwell visibly before LDC evidence capture.
6. Minimize the LDC, launch the isolated Rush ID Maker scaling-test instance, expose the safe Print-readiness fixture, verify its exact HWND, dwell visibly, then capture layout/screenshot evidence.
7. Require `app.report.foreground.ok === true` and LDC foreground proof for target PASS.
8. After original-scale restoration, verify the LDC is foreground again.
9. Keep the recovery guardian and no-registry-write policy intact.
10. Add focused regression coverage before full historical/native gates.

## Installation, update, and rollback

Keep v0.12.84 intact. Extract v0.12.87 to a separate folder and run `START-RUSH-ID-MAKER.bat`. If validation fails, stop using the candidate and return to v0.12.84. No data migration is introduced.

## Operator manual

1. Open the LDC and confirm Candidate v0.12.87, Accepted baseline v0.12.84, Rollback v0.12.80.
2. Run **Run One-Click Automatic Test**.
3. Run **Test All & Restore**.
4. Do not click another application while the scaling gate is running.
5. At each scale, Windows Settings may appear briefly while selecting the value. It must then disappear/minimize.
6. Observe the LDC in front, followed by Rush ID Maker in front with the Print-readiness fixture visible.
7. The same visible sequence must occur at 100%, 125%, and 150%.
8. Confirm Windows returns to the original display scale and the LDC returns to the foreground.
9. Review the captured visual/privacy evidence, create a Support Archive, and return it with its checksum.

## Testing strategy and actual results

Focused v0.12.87 source-level contracts cover:
- exact HWND conversion and structured foreground result parsing;
- Windows `GetForegroundWindow`/`SetForegroundWindow` verification;
- Settings yield/minimize behavior;
- mandatory LDC foreground proof;
- mandatory Rush ID Maker foreground proof;
- operator-visible dwell before app evidence capture;
- screenshot-only evidence cannot pass;
- accepted-source protection with no new production change;
- current LDC wording, documentation hierarchy, and packaging integrity.

Native Windows exact-package foreground-visible evidence remains pending until the candidate is run on the reference Windows machine.

## Automatic Test Gate and Print-to-PDF evidence

The existing Playwright/Electron one-click journey and exact one-page 6x4 Print-to-PDF proof remain mandatory. v0.12.87 does not change print geometry. The native 100%/125%/150% gate is repeated because this release changes the acceptance mechanism itself. Foreground proof is separate from internal screenshot/layout evidence and is required for each scale.

## Acceptance and remaining operator checks

Promotion requires:
- focused/full regression PASS;
- protected production source PASS;
- source/package/fresh-extraction integrity PASS;
- Windows one-click UI automation PASS;
- exact one-page 6x4 Print-to-PDF proof PASS;
- real Windows 100%, 125%, and 150% scale verification;
- LDC exact-HWND foreground verification PASS at each scale;
- Rush ID Maker exact-HWND foreground verification PASS at each scale;
- operator-visible dwell and visual confirmation that Settings does not remain in front;
- App Status/Print-readiness layout review at all scales;
- verified restoration to the original Windows scale and final LDC foreground proof;
- support archive privacy/integrity PASS.

No physical Epson test is required because no device-sensitive print behavior changes.

## Privacy, diagnostics, and evidence handling

The gate records native handle identifiers and foreground process/title metadata only as technical support evidence. The normal operator LDC view remains plain language. Full sanitized technical evidence remains behind the support/evidence workflow. Visual evidence still requires local operator privacy review before support archive creation.

## Known issues and limitations

- Native Windows foreground-visible acceptance for v0.12.87 is pending.
- Windows may legitimately deny foreground activation; that is recorded as FAIL rather than bypassed.
- Application-data Restore remains disabled pending a separately accepted release.
- Print-to-PDF is not physical Epson proof.
- Physical Epson and USB-camera validation remain separate future hardware gates unless device-sensitive behavior changes.

## Recovery and support

Operational recovery remains the intact accepted v0.12.84 folder. Preserve v0.12.86, support session `LDC-20260929071133-A17804`, its screen recording and checksum because they document the methodology defect that led to this hotfix.

## Traceability

| Requirement | Implementation | Automated evidence | Native/operator evidence |
| --- | --- | --- | --- |
| SCALE87-01 Settings yields | `display-scale-uia.ps1` | foreground visibility regression | screen observation |
| SCALE87-02 LDC foreground proof | `foreground-window.ps1`, `foreground-verifier.js`, scaling runner | foreground visibility regression | per-scale gate report |
| SCALE87-03 Rush ID Maker foreground proof | scaling smoke runner | foreground visibility regression | per-scale app report |
| SCALE87-04 Operator-visible dwell | scaling runner/app smoke | LDC UI/foreground tests | operator observation/video if supplied |
| SCALE87-05 Screenshot-only proof prohibited | target PASS logic + report schema | foreground visibility regression | support audit |
| SCALE87-06 Preserve app behavior | accepted v0.12.84 protection | scoped protection + full regression + PDF proof | no physical print required |

## IMRAD technical report

### Introduction

Native display scaling acceptance must prove not only that the target application's content can be rendered at a given DPI, but that the operator can actually see and use that application while the target scale is active. The v0.12.86 run exposed a distinction between background window-content capture and foreground-visible usability.

### Methods

The accepted product boundary remains v0.12.84, with the three v0.12.86 operator-UI changes carried forward unchanged. A Windows foreground verifier was added around exact native HWNDs. Settings is made to yield after scale selection, the LDC and Rush ID Maker are independently foreground-verified, each remains visible briefly, and evidence is captured only after verification. Target PASS logic now includes foreground proof.

### Results

Focused source-level contracts pass for the new foreground methodology and accepted-source protection. Pilot/LDC preflight passes with 0 required failures and 4 expected non-Windows advisories. The targeted engineering gate `LDC-20260929075006-724228` is PENDING HUMAN with SETUP, REGRESSION, UI-automation contract, CLEANUP and REPORT passing while live PDF proof remains reserved for Windows. The full engineering gate `LDC-20260929075019-19A1FF` is PENDING HUMAN with SETUP, REGRESSION, FULL_REGRESSION, CLEANUP and REPORT passing; native Electron UI automation and PDF printing are correctly NOT APPLICABLE on this non-Windows engineering host. Native exact-package Windows foreground results remain pending until execution on the reference machine.

### Discussion

The correction strengthens evidence quality without changing Rush ID Maker's production print/photo behavior. It also prevents a general class of false positives: window-content APIs are useful for deterministic UI evidence but cannot alone establish what the user saw on the desktop.

## Conclusions and recommendations

Do not promote v0.12.86. Validate v0.12.87 as the corrected acceptance-methodology candidate. Promote only if every scale proves Windows scale, DPR/layout, exact LDC foreground, exact Rush ID Maker foreground, operator-visible presentation, restoration, privacy and package integrity.

## Checksums and evidence references

v0.12.86 Windows scaling support session: `LDC-20260929071133-A17804`.  
v0.12.86 support SHA-256: `7102d814256510bf6e55f70648a918e8d983170df6ee03ba12ccabf035c97673`.  
Observed acceptance defect: Windows Settings remained in the foreground during the actual 100%/125%/150% interval, while internal app/LDC captures still looked valid.  

v0.12.87 targeted engineering session: `LDC-20260929075006-724228` - **PENDING HUMAN**.  
v0.12.87 full engineering session: `LDC-20260929075019-19A1FF` - **PENDING HUMAN**; complete historical regression PASS.  
Final source/handoff SHA-256 values are recorded in the separately generated artifact checksum file after packaging.
