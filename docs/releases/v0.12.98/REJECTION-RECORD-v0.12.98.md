# Rush ID Maker v0.12.98 - Rejection Record

**Release:** v0.12.98 - History/Reprint Reliability & Separation  
**Status:** REJECTED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.97  
**Windows evidence session:** `LDC-20260930133903-EDE0A9`

## Reason

The Windows One-Click Automatic Test Gate failed in `UI_AUTOMATION` at `AUTO-RPR-001`.
The Playwright runner attempted to click `#clear` while the control was hidden inside the closed
`#packageOptions` (Advanced layout) disclosure. `AUTO-PDF-001` was then blocked by the fail-fast
automation sequence; no independent PDF-engine failure was established.

## Evidence

- Support ZIP SHA-256: `1d4cb29fd416d0269618e710300253c90b4c2fc7dce922afecabb42b347d507c`
- 886 manifest-listed evidence files; zero size/hash mismatches; manifest itself was the only extra ZIP entry.
- SETUP / REGRESSION / CLEANUP / REPORT: PASS.
- UI_AUTOMATION: FAIL.
- PDF_PRINT: FAIL/BLOCKED after the earlier automation failure.
- Production source protection: PASS; accepted v0.12.97 baseline, 62 unchanged + cumulative authorized `src/renderer.js`.
- Visual/privacy evidence: approved/PASS.

## Disposition

Do not patch v0.12.98 in place. v0.12.99 is the automation visibility hotfix candidate.
