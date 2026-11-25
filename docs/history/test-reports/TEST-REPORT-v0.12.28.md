# v0.12.28 Test Report — Custom ID Template Builder

## Scope
Adds a local custom ID template builder on top of the v0.12.26 data-driven registry.

## Functional changes
- Create named custom templates.
- Enter dimensions in inches, centimeters, or millimeters.
- Automatic conversion to physical inches for the layout engine.
- Portrait/landscape/square orientation derived from physical dimensions.
- Local persistence on the workstation.
- Update existing custom templates by selecting them and saving.
- Delete selected custom templates.
- Custom templates participate in the existing ID template selector and orientation preview.

## Safety/compatibility
- Built-in templates are unchanged.
- Printing implementation is unchanged.
- Customer photos are not stored in custom-template records.
- Reprint remains compatible because job snapshots retain physical dimensions.

## Automated validation
- Custom template normalization contract: PASS
- Unit conversion contract: PASS
- Invalid input rejection: PASS
- Renderer integration contract: PASS
- Full regression suite: PASS (after package/version synchronization)

## Manual test requested
1. Open Step 2.
2. Expand Create / manage custom ID template.
3. Create a template such as 30 × 40 mm.
4. Save it.
5. Select it again after changing templates.
6. Confirm orientation preview and Step 4 dimensions.
7. Restart the application and confirm the custom template remains available.
8. Delete it and confirm it disappears.


## v0.12.28 bug-fix validation

The custom-template workflow was reviewed against the operator video uploaded for v0.12.27. The observed issue was that a newly saved custom template reported success but the ID-template selector remained on the previous built-in template. The fix explicitly selects and verifies the newly saved template, keeps the builder open after save, and opens the builder when the one-time Custom size option is selected.
