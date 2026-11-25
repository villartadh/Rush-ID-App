# Rush ID Maker v0.12.114 - Rejection Record

**Status:** REJECTED / NOT ACCEPTED  
**Windows session:** `LDC-20261004094258-07D357`  
**Accepted baseline remains:** v0.12.113

## Reason

The exact Windows One-Click gate failed REGRESSION. Two live registry commands still invoked v0.12.104 tests that hard-coded the former live accepted baseline `0.12.101`:

- `tests/display-scaling-baseline-loader-v0.12.104.test.js`
- `tests/scoped-production-protection-v0.12.104.test.js`

Both failed because the synchronized live baseline correctly resolved to `0.12.113`. SETUP, UI_AUTOMATION, PDF_PRINT, CLEANUP and REPORT passed; Playwright/Electron journey passed 29/29; protected production verification passed 63/63 against v0.12.113. The failure is therefore a release-harness registry rollover defect, not a production-source regression.

## Integrity

Uploaded support ZIP SHA-256: `d7308f61cdaca84bc25239fc19f7acf6756961d5d9cef69bc9f5db512dc36489`. ZIP CRC passed. Internal support manifest controlled 1,168 evidence files; all 1,168 independently matched byte size and SHA-256.

## Follow-up

Open v0.12.115 as a new candidate. Do not edit v0.12.114 in place. Replace the two stale live-registry invocations with current v0.12.113-baseline-aware tests while retaining archive-safe v0.12.106 historical coverage in the full historical suite.
