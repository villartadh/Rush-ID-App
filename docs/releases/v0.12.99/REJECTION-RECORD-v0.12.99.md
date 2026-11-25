# Rush ID Maker v0.12.99 - Rejection Record

**Release:** v0.12.99 - History/Reprint Automation Visibility Hotfix  
**State:** REJECTED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.97  
**Windows LDC session:** `LDC-20261001032432-34C071`  
**Support ZIP SHA-256:** `1cbaedeee39d6d40556b954e683208111452b5d01219fc9bd7286dec981f9ad7`

## Evidence integrity

The uploaded support ZIP matched its external checksum and passed ZIP CRC validation. Its `support-archive-manifest.json` listed **870 evidence files**; independent validation found **0 missing files, 0 size mismatches, and 0 SHA-256 mismatches**, with only `support-archive-manifest.json` itself as the additional archive entry. Privacy status was PASS and visual evidence was operator-approved.

## Gate result

- SETUP - PASS
- REGRESSION - PASS
- UI_AUTOMATION - FAIL
- PDF_PRINT - FAIL/BLOCKED after the earlier automation failure
- CLEANUP - PASS
- REPORT - PASS

`AUTO-RPR-001` failed. `AUTO-PDF-001` and the final screenshot were blocked by fail-fast behavior; therefore this session did **not** establish an independent PDF-engine defect.

## Confirmed root cause

The v0.12.99 runner attempted to make `#packageOptions` open and then wait for `#clear` (Clear Package) to become visible. The Playwright trace proves `#packageOptions` had the `open` attribute, but the accepted Rush-mode CSS intentionally applies:

`body[data-workflow-mode="rush"] .advancedDetails:not(.diagnosticsDetails){display:none}`

Therefore the whole Advanced-layout disclosure remained hidden by design and `#clear` could never become visible. Playwright timed out after 7 seconds. This was an **automation design defect**, not a reason to expose Advanced layout in Rush mode.

## Successor rule

v0.12.100 must keep the production UI unchanged and exercise package mutation through controls that are actually visible in Rush mode: **Quantity + Add size**. The History/Reprint automation must contain no dependency on `#packageOptions` or `#clear`.
