# Rush ID Maker Acceptance Record - v0.12.90

**Decision:** ACCEPTED  
**Accepted release:** v0.12.90 - Foreground Verification Runtime + Settings Yield Hotfix  
**Acceptance date:** 2026-09-29  
**Previous accepted baseline:** v0.12.84  
**Rollback baseline after promotion:** v0.12.84  
**Frozen UI / physical-print behavior reference:** v0.12.69

## Evidence identity

- Windows display-scaling Support-LDC session: `LDC-20260929105129-B86157`
- Support archive: `rush-id-maker-v0.12.90-support-LDC-20260929105129-B86157.zip`
- Support archive SHA-256: `9122ca5cacb0f0f819c042b3bcc47c8095e7c55fc039614190a210db5a868267`
- Support archive integrity: PASS; 18/18 internal source-inventory entries matched size and SHA-256.
- Visual evidence: 6 files, operator-reviewed and approved for support inclusion.
- Operator screen recording: `20260929-1050-40.1462461.mp4`
- Screen-recording SHA-256: `b8403f76e8325f3600dff5380a7f60eabddcf7b4cb813988e707061b65386e61`
- Accepted v0.12.90 source ZIP SHA-256: `eaa3d9d2e90c7b50e0a2863ecdbc8458122ce1b23682c7b132f658ae056fc30e`

## Native Windows acceptance

| Target | Windows scale | LDC foreground | Rush ID Maker foreground | App DPR | Layout issues | Settings obstructing evidence | Result |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| 100% | verified | `FOREGROUND_VERIFIED` | `FOREGROUND_VERIFIED` | 1.00 | 0 | No | PASS |
| 125% | verified | `FOREGROUND_VERIFIED` | `FOREGROUND_VERIFIED` | 1.25 | 0 | No | PASS |
| 150% | verified | `FOREGROUND_VERIFIED` | `FOREGROUND_VERIFIED` | 1.50 | 0 | No | PASS |

DPR verification: **DPR 1.00 at 100%**, **DPR 1.25 at 125%**, and **DPR 1.50 at 150%**.

The LDC remained visibly foreground for approximately 1400 ms at each target before Rush ID Maker was foreground-verified. Rush ID Maker remained operator-visible for approximately 2400 ms at each target before evidence capture. Internal window capture alone was not used as acceptance proof.

## Restoration

- Original Windows scale: 100%.
- Restore target: 100%.
- Windows restore request: PASS.
- Independent restored-scale verification: PASS.
- LDC foreground verification after restore: PASS.
- Recovery guardian: active during the scaling session.

## Operator-visible confirmation

The supplied screen recording visually corroborates the intended sequence: Windows Settings appears only for scale selection, then yields; LDC becomes visibly foreground; Rush ID Maker becomes visibly foreground; the sequence repeats across 100%, 125% and 150%; then Windows returns to 100% and LDC is visible again.

The recording also shows the v0.12.90 One-Click Automatic Test completing before the scaling run, including application automation and PDF-output completion. The scaling Support-LDC archive itself is specifically the display-scaling session and therefore does not contain the standalone PDF proof artifact.

## Operator UI findings carried into acceptance

- Recent Activity operator projection no longer exhibits the redundant adjacent routine-status clutter that triggered the v0.12.86 correction. Full sanitized technical evidence remains preserved in the background.
- The unified Print-readiness strip is readable at 100%, 125% and 150%, with no measured layout issues.
- The established 4x6 / 1800x1200 / 300-DPI / Actual Size print contract is unchanged.

## Decision

**v0.12.90 is ACCEPTED as the product/source baseline.**

Future work must clone v0.12.90 rather than edit it in place. v0.12.84 becomes the immediate rollback baseline; v0.12.80 remains an older proven PDF/engineering rollback line; v0.12.69 remains the frozen UI/physical-print behavior reference.
