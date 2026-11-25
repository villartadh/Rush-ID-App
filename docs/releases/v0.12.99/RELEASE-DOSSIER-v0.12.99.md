# Rush ID Maker v0.12.99 - History/Reprint Automation Visibility Hotfix

**Status:** Engineering Candidate - Windows One-Click UI/PDF acceptance pending  
**Accepted baseline:** v0.12.97  
**Rejected predecessor:** v0.12.98  
**Production behavior carried forward:** v0.12.98 History/Reprint identity isolation  
**Hotfix scope:** LDC/Playwright automation only

## Abstract

v0.12.99 corrects a Windows acceptance-gate defect discovered while validating v0.12.98. The
v0.12.98 production History/Reprint implementation reached Step 3 with an isolated `activeJobId`,
but the Playwright acceptance runner attempted to click the `#clear` ("Clear Package") control
while it remained hidden inside the closed `#packageOptions` ("Advanced layout") disclosure.
This caused `AUTO-RPR-001` to time out and blocked the later Print-to-PDF proof. v0.12.99 opens
the disclosure, waits for the control to become visible, and only then clicks it. No production
`src/` code is added or changed relative to v0.12.98. Accepted v0.12.97 remains the production
baseline, with cumulative authorization limited to `src/renderer.js` for the already-implemented
History/Reprint isolation fix.

## Introduction

The v0.12.98 Windows support session `LDC-20260930133903-EDE0A9` recorded SETUP,
REGRESSION, CLEANUP, and REPORT as PASS, but UI_AUTOMATION failed at `AUTO-RPR-001`.
The failure screenshot showed Step 3 - Frame & Package with a new `JOB-RP-...` working
identity, indicating the production reprint route had advanced correctly. The automation runner,
however, clicked a hidden control inside a collapsed HTML `<details>` element.

## Methods

1. Independently verified the v0.12.98 support ZIP checksum and ZIP CRC.
2. Verified all 886 support-manifest entries by byte size and SHA-256; the support manifest itself
   was the only additional ZIP member.
3. Inspected `automation-report.json`, `gate-report.json`, the failing screenshot, command log,
   application HTML, and exact automation runner source.
4. Preserved v0.12.98 as REJECTED; created v0.12.99 non-destructively.
5. Changed only the History/Reprint automation sequence:
   - open `#packageOptions`;
   - wait for `#clear` to be visible;
   - click `#clear`.
6. Added `AUTOGATE-099-001` and release-specific source/metadata/documentation tests.
7. Preserved accepted v0.12.97 production protection: 63 production files, 62 unchanged and the
   cumulative `src/renderer.js` authorization from the History/Reprint fix.
8. A new Epson physical print is not required because v0.12.99 does not change production
   print/layout/photo-processing code.

## Results

Engineering validation is complete on the non-Windows host:

- Preflight: PASS with 0 required failures.
- v0.12.99 release suite: PASS, including `AUTOGATE-099-001`.
- Full historical regression: 132/132 package test groups PASS.
- Targeted LDC session `LDC-20260930142748-E53707`: 53/53 command results PASS.
- Full LDC session `LDC-20260930142701-0601BE`: 54/54 command results PASS.
- Production source protection: PASS; accepted v0.12.97 baseline, 62 unchanged files plus cumulative authorized `src/renderer.js`.
- v0.12.99 introduces no new production `src/` change relative to v0.12.98.

Windows promotion still requires:

- UI_AUTOMATION = PASS, including `AUTO-RPR-001`;
- PDF_PRINT = PASS after the History/Reprint step;
- SETUP / REGRESSION / CLEANUP / REPORT = PASS;
- registry reconciliation accounts for all 36 required v0.12.99 IDs.

## Discussion

The v0.12.98 failure was an acceptance-harness visibility defect, not evidence of a production
History/Reprint or PDF-generation defect. Because the runner is fail-fast, the Print-to-PDF step
was blocked after the earlier UI automation failure and therefore cannot be classified as an
independent PDF failure. The hotfix makes the automation follow the same visible UI contract an
operator would use: expand Advanced layout before interacting with Clear Package.

## Conclusion

v0.12.99 is a narrowly scoped acceptance-harness hotfix. v0.12.98 remains rejected and must not
be promoted. v0.12.97 remains the accepted immutable baseline until a Windows support archive for
v0.12.99 proves all six gate phases PASS.

## Recommendations

Run the exact v0.12.99 Source Candidate on the Windows reference machine through the One-Click
Automatic Test Gate and upload the resulting support ZIP. Do not perform a new Epson physical print
unless source-protection evidence shows an unexpected production print/layout change.
