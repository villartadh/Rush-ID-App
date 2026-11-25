# Rush ID Maker v0.12.84 Acceptance Record

**Accepted release:** v0.12.84 - Windows Settings UIA Discovery + Restore Truthfulness Hotfix  
**Acceptance date:** 2026-09-29  
**Reference environment:** Windows 11, Electron 44.2.0, Node 24.21.0  
**Previous accepted baseline:** v0.12.80  
**New rollback baseline:** v0.12.80  
**Frozen UI / physical-print reference:** v0.12.69

## Decision

**ACCEPTED.** v0.12.84 completed the declared native Windows display-scaling acceptance gate and is the protected source baseline for new Rush ID Maker work.

## Native Windows acceptance evidence

Support session: `LDC-20260929051339-860AA6`  
Support archive: `rush-id-maker-v0.12.84-support-LDC-20260929051339-860AA6.zip`  
Support archive SHA-256: `5782906136dda54aaa6c403c5869e76d56b2b3d2cd7e0f666e79bf656c4043c8`

| Required scale | Windows scale verified | Rush ID Maker DPR/layout | LDC DPR/layout | Result |
| ---: | --- | --- | --- | --- |
| 100% | PASS | DPR 1.00 / PASS | DPR 1.00 / PASS | PASS |
| 125% | PASS | DPR 1.25 / PASS | DPR 1.25 / PASS | PASS |
| 150% | PASS | DPR 1.50 / PASS | DPR 1.50 / PASS | PASS |

Original scale was **100%**. The Test All & Restore workflow restored **100%** and independently verified restoration: **PASS**.

The scaling gate captured six focused screenshots (Rush ID Maker + LDC at each required scale). The support archive records `APPROVED_FOR_SUPPORT_ARCHIVE` local visual/privacy review for all six visual files. The support archive privacy scan is **PASS** and the gate overall status is **PASS**.

## Protected contracts

- v0.12.84 becomes the accepted engineering/product source baseline.
- v0.12.80 becomes the immediate rollback baseline.
- v0.12.69 remains the frozen UI / previously confirmed physical-print reference.
- The native scaling gate is accepted as a repeatable LDC capability.
- Print-to-PDF evidence remains separate from real physical-printer evidence.
- Physical Epson + USB-camera validation remains a future higher-level hardware gate; it is not inferred from display-scaling evidence.

## Promotion rule for subsequent work

Do not edit accepted v0.12.84 in place. Clone it to a new versioned candidate, protect all 63 accepted production `src/` files by exact SHA-256, and authorize production changes only when a later release scope explicitly requires them.
