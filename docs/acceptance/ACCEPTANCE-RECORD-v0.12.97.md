# Acceptance Record - Rush ID Maker v0.12.97

**Release:** v0.12.97 - Gap-Aware Smart Orientation Hardening  
**Acceptance date:** 2026-09-30  
**Status:** ACCEPTED / IMMUTABLE  
**Supersedes:** v0.12.96  
**Rollback/reference:** v0.12.96

## Accepted evidence
- Release dossier ZIP SHA-256: `70391eb67ebd5cd8744dc62150d3433963ba85a074e4b41aa0ecdb9537875520`.
- Windows/LDC support ZIP SHA-256: `72f2883598a5093f4c4d760ce852f964c41089ddc530a2c72747e66c09fb0a40`.
- Support archive manifest verification: 745 manifest-listed evidence files matched size/SHA-256; only the manifest itself was the additional ZIP entry.
- Automatic Test Gate: SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT PASS.
- Playwright/Electron journey: 28/28 PASS.
- Print-to-PDF: one page, 1800x1200 raster at 300 DPI, exact 432x288 pt (6x4 inch) MediaBox.
- Protected production source: accepted v0.12.96 baseline, 62 unchanged production files, one authorized change `src/layout/layout-engine.js`.

## Physical Epson acceptance
Targeted case passed on Windows/Epson:
- 1.25 x 1.50 in
- quantity 7
- Auto photo orientation
- Smart layout rotation
- manual spacing
- margin 0.10 in
- gap 0.05 in
- 4x6 paper
- Actual Size / 100%

Observed acceptance: one sheet, all seven photos, no clipping or overlap, visible gap, margins respected, approximate physical ID size, no unexpected scaling/orientation.

## Decision
v0.12.97 is the accepted immutable production/source baseline for the next release. Future work must clone this exact baseline rather than edit it in place.
