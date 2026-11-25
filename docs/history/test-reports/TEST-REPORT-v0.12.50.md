# Test Report — v0.12.50

## Automated validation

Command: `npm test`

Result: **PASS**.

The full regression suite completed successfully, including the preserved v0.12.43–v0.12.49 contracts and the new `tests/csp-local-data-fetch-v0.12.50.test.js` check.

The v0.12.50 test verifies that:

- CSP still restricts scripts to local application assets and does not allow `unsafe-eval`.
- `connect-src` permits only `'self'`, `data:` and `blob:` sources required by the existing offline image-to-byte conversion paths.
- HTTP/HTTPS renderer connections are not opened.
- existing source-image and processed-data URL byte-conversion code remains present.
- PHOTO_VAULT and BACKGROUND failure diagnostics remain available.

## Runtime evidence that motivated this release

The Windows v0.12.49 Diagnostic Monitor showed repeated `PHOTO_VAULT Photo asset persistence failed` events with `Failed to fetch`, and local background removal failed with the same error before the local engine could receive image bytes. The v0.12.49 CSP used `connect-src 'none'`, which blocked the renderer's established `fetch(data:/blob:)` conversion.

## Still required

Windows operator acceptance must confirm that face detection completes, background removal completes, and PHOTO_VAULT persistence no longer reports `Failed to fetch`. Physical Epson L11050/PrintFab dimensional measurement remains a separate hardware acceptance step.
