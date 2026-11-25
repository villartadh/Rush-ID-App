# Test Report — v0.12.56

## Automated

- `node --check src/renderer.js`: PASS.
- `npm test`: PASS through `test:v0.12.56`.
- v0.12.56 contract verifies customer metadata debouncing, metadata-only persistence, blur/change flush, unchanged Photo Vault asset suppression, Reprint asset-token restoration, and persistence diagnostics.
- Historical v0.12.55 sandbox regression remains active and passes under package version 0.12.56.

## Not established by automated tests

- Live Windows timing/UX of customer field persistence.
- Actual reduction in on-disk writes on the operator PC.
- Physical Epson L11050/PrintFab output.

## Operator gate

Use the checklist in `RELEASE-NOTES-v0.12.56.md` and export Diagnostic Monitor if repeated Photo Vault writes still occur during normal customer typing.
