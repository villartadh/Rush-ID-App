# Rush ID Maker v0.12.75 - Technical Project Report

## Abstract
v0.12.75 corrects a release-packaging defect discovered during Windows acceptance of v0.12.74. The v0.12.74 source hierarchy and application behavior passed engineering tests, but its distributed ZIP omitted the current canonical LDC release guide required by preflight. The corrective release adds the missing current-release guide, archives the superseded guide, and adds a packaging-integrity regression that fails when required version-matched records are absent. No photo, framing, layout, print, reprint, privacy/admin, or persistence behavior is changed. v0.12.73 remains the accepted rollback until v0.12.75 Windows acceptance completes.

## Introduction
The project uses a fail-closed bootstrap and controlled LDC gate. Release documentation is therefore part of the executable acceptance contract, not merely optional prose. A missing required guide correctly stopped startup rather than permitting an incompletely packaged candidate to run.

## Methods
The v0.12.74 source ZIP was reproduced from a fresh extraction. The failed preflight requirement was traced to `docs/releases/LDC-v0.12.74.md`. v0.12.75 introduces a current `docs/releases/LDC-v0.12.75.md`, an archived v0.12.74 guide, version-matched preflight, and an automated packaging-integrity test. Existing product source remains unchanged.

## Results
Engineering verification is recorded in `TEST-REPORT-v0.12.75.md`. Windows operator acceptance remains pending until the new ZIP completes bootstrap/preflight and the single-click Launch / Focus workflow is reconfirmed.

## Discussion
The defect demonstrates that repository housekeeping must preserve both runtime files and release-control records. Fresh-extraction verification is now an explicit release gate so working-folder success cannot substitute for distributed-package completeness.

## Conclusion
v0.12.75 is limited to packaging and release-control hardening. Product behavior remains inherited from the v0.12.74 housekeeping candidate and the accepted v0.12.73 baseline.
