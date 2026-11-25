# v0.12.30 Test Report — Custom Template Flow

## Scope

This release fixes three functional issues reported during real-world custom ID template testing:

1. Saving a new custom template could reuse the selected custom template ID and overwrite the previous saved template.
2. The Step 2 realtime ID preview did not progressively reflect unsaved width/height/unit edits.
3. Step 3 did not visibly carry the selected Step 2 template into the photo-review workspace.

## Changes

- Added explicit custom-template edit state.
- Added **New Template** action.
- Existing templates are updated only when explicitly in edit mode.
- Duplicate custom-template names are rejected rather than silently overwriting another template.
- Added a draft-template preview path for live width/height/unit/name edits.
- Added Step 3 selected-template summary with dimensions and orientation.
- Preserved printing implementation and all existing functional-core modules.

## Automated validation

- `node --check src/renderer.js` — PASS
- `node tests/custom-id-template-flow-v0.12.30.test.js` — PASS
- Full `npm test` — PASS

## Hardware/UI validation status

The reported bugs were reproduced from the supplied video and corrected in code. The release still requires the operator to repeat the custom-template workflow in Electron on Windows to validate the interactive behavior after installation.
