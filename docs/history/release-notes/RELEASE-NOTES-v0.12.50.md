# Release Notes — v0.12.50 CSP Local Data Fetch Fix

## Reason for release

The v0.12.49 Windows acceptance log showed a security-hardening regression: `connect-src 'none'` blocked the renderer's existing offline `fetch(data:/blob:)` image-to-byte conversion. This produced repeated `PHOTO_VAULT ... Failed to fetch` warnings and caused local background removal to fail before MODNet/GrabCut received the image. Face detection likewise started but could not complete its byte-conversion path.

## Fix

- CSP now uses `connect-src 'self' data: blob:`.
- External HTTP/HTTPS renderer networking remains blocked.
- No external API or network service was added.
- v0.12.49 trusted IPC, popup/navigation blocking, permission denial and viewport telemetry deduplication remain enabled.
- v0.12.48 framing/Reprint/Step-4/print behavior is intentionally unchanged.
- Added a regression test that fails if required `data:`/`blob:` fetch support is removed or HTTP/HTTPS is opened.

## Required operator acceptance

Verify no `Failed to fetch` in PHOTO_VAULT during normal saving; face detection completes; background removal completes; Step 3/Step 4/Reprint remain working; and the previous insecure-CSP warning stays absent.
