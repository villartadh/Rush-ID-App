# Rush ID Maker v0.12.100 - Rush-Mode History/Reprint Automation Hotfix

**Status:** Engineering candidate - Windows UI/PDF acceptance pending  
**Accepted immutable baseline:** v0.12.97  
**Rejected predecessors:** v0.12.98, v0.12.99  
**Production-source scope:** no new `src/` changes beyond the cumulative authorized `src/renderer.js` History/Reprint isolation change introduced in v0.12.98.

## Abstract

v0.12.100 corrects a Windows Automatic Test Gate defect discovered in v0.12.99. The prior hotfix opened the Advanced-layout `<details>` element before waiting for Clear Package, but Rush mode intentionally hides all non-diagnostic `.advancedDetails` via CSS, so the button remained invisible. This release changes only the Playwright/LDC automation path: the History/Reprint journey modifies the restored package using the visible **Quantity + Add** path (Quantity input and Add size button). The production Rush-mode interface, History/Reprint identity implementation, layout engine, print engine, photo pipeline, privacy/admin behavior, and accepted v0.12.97 baseline remain protected. Release-specific regressions forbid future History/Reprint automation from depending on `#packageOptions` or `#clear` and require visible Quantity/Add interaction. Engineering validation must pass before Windows UI automation and Print-to-PDF evidence can close acceptance.

## Introduction

v0.12.98 introduced the required separation between immutable historical `sourceJobId` and mutable reprint `activeJobId`, but its first Windows acceptance run exposed an automation problem. v0.12.99 attempted to fix that problem by opening Advanced layout before using Clear Package. Windows evidence from `LDC-20261001032432-34C071` proved that strategy was invalid because Rush mode intentionally hides the entire Advanced-layout disclosure even when its DOM `open` attribute is set.

The objective of v0.12.100 is therefore narrow: **make the History/Reprint acceptance journey use only Rush-mode-visible package controls while preserving every production behavior contract**.

## Methods

1. Preserve accepted v0.12.97 as the immutable production baseline.
2. Preserve the v0.12.98 `src/renderer.js` History/Reprint isolation implementation without additional production edits.
3. Replace the failing automation sequence `open #packageOptions -> wait/click #clear -> add quantity 3` with `wait visible #quantity -> fill 1 -> wait visible #add -> click`.
4. The restored fixture already contains quantity 2; adding one copy produces quantity 3, preserving the isolation oracle used by `AUTO-RPR-001`.
5. Add `AUTOGATE-100-001` proving the visible Quantity/Add path exists.
6. Add `AUTOGATE-100-002` proving the History/Reprint automation function has no `#packageOptions` or `#clear` dependency while Rush CSS continues to hide Advanced details.
7. Preserve the 35 History/Reprint/layout/print/PDF IDs from v0.12.98, for **38 required current IDs** in total, including `VERSION-100-001` for three-digit semantic patch compatibility.
8. Harden the historical v0.12.60 version gate to parse numeric semantic-version components, and add `VERSION-100-001` so v0.12.100+ is accepted correctly.
8. Run release-specific tests, complete historical regression, source protection, LDC targeted/full engineering gates, final manifest integrity, and fresh-extraction verification.

## Results

Engineering validation on the non-Windows host is complete:

- Preflight: **PASS**, 0 required failures, 4 environment advisories.
- v0.12.100 release suite: **PASS**, including `AUTOGATE-100-001`, `AUTOGATE-100-002`, and `VERSION-100-001`.
- Full historical regression: **133/133 package test groups PASS**.
- Targeted LDC session `LDC-20261001034106-F50C7F`: **54/54 command results PASS**; PDF_PRINT remains pending because Windows `printToPDF` is unavailable on this host.
- Full LDC session `LDC-20261001034107-1CFD6E`: **55/55 command results PASS**, `FULL_REGRESSION=PASS`; Windows UI_AUTOMATION/PDF_PRINT are NOT APPLICABLE on this host.
- Production protection: **PASS**, 63 production files accounted, 62 unchanged from accepted v0.12.97 and only cumulative `src/renderer.js` authorized.

Windows acceptance remains pending until all six phases pass on the reference Windows machine: SETUP, REGRESSION, UI_AUTOMATION, PDF_PRINT, CLEANUP, and REPORT. `AUTO-RPR-001` and `AUTO-PDF-001` are release-blocking.

## Discussion

The v0.12.99 failure demonstrates why automation must respect the operator-visible mode contract rather than manipulate DOM state that CSS intentionally suppresses. v0.12.100 does not make Clear Package visible in Rush mode because doing so would change product behavior to satisfy a test. Instead, the test follows a visible operator path that exercises the same package-isolation requirement.

No new Epson physical print is required because this release changes automation/test/release plumbing only; production layout and print sources remain protected against accepted v0.12.97.

## Conclusion

v0.12.100 is eligible for Windows acceptance only after engineering gates pass. Promotion requires a Windows support archive proving `AUTO-RPR-001=PASS`, `AUTO-PDF-001=PASS`, and all six LDC phases PASS.

## Recommendations

Keep Rush-mode automation restricted to visible controls. Any future automation that intentionally accesses hidden engineering state must use an explicit non-UI test path and must not be presented as an operator journey.
