# v0.12.26 Test Report — Data-Driven ID Template Registry

## Scope

This release strengthens the functional core by moving the ID-template catalog behind a validated domain registry. Step 2 now groups templates by category and exposes template metadata without weakening the Electron security boundary.

## Changes verified

- ID templates carry validated category, unit, orientation, tags, and advisory metadata.
- `IDTemplateRegistry` provides list/get/category/validation operations.
- Secure preload exposes only registry-derived template data to the renderer.
- Step 2 groups templates into Common, Passport / Travel, and Metric categories.
- Generic passport sizing remains explicitly advisory and does not claim authority-specific compliance.
- Custom size remains available.
- Printing implementation was not changed.

## Automated validation

Full `npm test` completed successfully on the release source.

Coverage includes workflow, UI, layout, face-safe crop, local vision contracts, background removal/matting, framing, history, photo vault, privacy/retention, admin security, printing, OOP architecture, package presets, reprint fidelity, and the new ID-template registry contract.

Targeted checks also passed:

- `node --check src/domain/IDTemplate.js`
- `node --check src/domain/IDTemplateRegistry.js`
- `node --check src/preload.js`
- `node --check src/renderer.js`
- `node tests/id-template-registry-v0.12.26.test.js`
- `node tests/version-sync.test.js`
- `node tests/id-templates.test.js`
- `node tests/package-presets-v0.12.24.test.js`

## Hardware status

Printing remains accepted for the current functional-core phase based on the operator's prior physical Epson L11050 / PrintFab validation. No new physical print test was performed as part of this build.
