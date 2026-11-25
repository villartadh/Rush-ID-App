# Rush ID Maker v0.12.31 — Custom Template Flow Fix

## Baseline

Source baseline: `rush-id-maker-v0.12.30-custom-template-flow-fix(1).zip` supplied by the operator.

## Issues addressed

1. Saving a new custom template could interact with the previous custom-template edit state, causing the previous saved template to be updated instead of creating an independent template.
2. A new custom-template draft could remain logically attached to the previously selected template.
3. Step 3 read only the persisted/selected template and did not consistently reflect an active unsaved custom-template draft from Step 2.
4. Changing custom-template dimensions needed to update the ID setup dimensions and preview progressively.
5. Job snapshots needed to retain the active template definition so an unsaved custom draft was not represented only as the generic `custom` ID.

## Fixes

- Added a single `getActiveIDTemplate()` path for saved templates and live custom drafts.
- Starting a new custom template explicitly switches the template selector to `Custom size (one-time)` and clears edit mode.
- Package creation uses the active template, including a live custom draft.
- Step 3 displays the live custom-template draft when present.
- Custom-template input changes update ID setup dimensions through the existing animation-frame preview path.
- Saved-template selection immediately applies its physical dimensions.
- Job snapshots retain the active template geometry and metadata.
- Existing duplicate-name protection and explicit edit IDs remain in place.

## Automated validation

Full `npm test` passed.

New regression contract:

`PASS: v0.12.31 custom template state-flow regression contract`

Existing v0.12.30 custom-flow contract also passed.

## Hardware status

No physical print test was performed for this code-only flow fix. Existing physical Epson L11050 / 4×6 printing remains the accepted baseline and was not changed.

## Required operator validation

- Create Template A and save.
- Click New Template.
- Create Template B and save.
- Confirm A and B both remain.
- Select A, modify it, and save; confirm B is unchanged.
- While editing a new custom draft, change width/height and confirm Step 2 preview updates progressively.
- Continue to Step 3 and confirm the same template name/dimensions appear.
- Continue to Package and confirm the package uses the same physical dimensions.
- Reopen/restart and confirm saved templates remain available.
