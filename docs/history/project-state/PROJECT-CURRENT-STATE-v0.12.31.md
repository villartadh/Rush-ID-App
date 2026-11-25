# Rush ID Maker — Current State v0.12.31

## Current baseline

v0.12.31 is based directly on the operator-supplied v0.12.30 source ZIP.

## Current focus

Custom ID template workflow hardening.

## Confirmed printing baseline

Physical 4×6 printing on the current Epson L11050 setup has previously been confirmed by the operator. This release does not alter the print engine.

## Current fixes

- Explicit custom-template create/edit mode.
- Duplicate custom-template names are rejected.
- Saved templates use persistent IDs.
- New Template detaches from the previous template.
- Live custom drafts are used by Step 2, Step 3, and package creation.
- Step 3 reads the active template/draft instead of only the saved registry.
- Job snapshots preserve active template geometry.

## Next work

1. Operator UI validation of v0.12.31.
2. If confirmed, package-engine stress validation.
3. Layout-engine validation with built-in and custom metric templates.
4. Print regression using the already-confirmed Epson L11050 / 4×6 path.
5. Only after core workflow stability: history/business hardening.
