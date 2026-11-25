# Release Notes — v0.12.45 — Native Photo Picker Reliability

## Why this hotfix exists
The v0.12.44 Windows test showed the native file dialog displaying and selecting a portrait, but the application returned to the Photo step without loading the image. Because the failure occurs before framing, this release fixes photo acquisition first.

## Changes
- Added a main-process Electron native image picker with explicit JPG/JPEG/PNG/WebP filters.
- Added a secure preload `choosePhoto` IPC bridge.
- Added renderer-side base64/data-URL image loading.
- Added extension fallback for Windows file types whose MIME metadata is empty or inconsistent.
- Added explicit load-error logging and status reporting.
- Retained the existing HTML file-input `change` path as a compatibility fallback.
- Preserved v0.12.44 framing constraint enforcement.
- No changes to 4×6 / 1800×1200 / 300 DPI printing mathematics.

## Automated validation
All existing regression tests pass, including the new native photo picker contract test.

## Required Windows validation
The operator must repeat the exact v0.12.44 photo-selection test and confirm the selected image appears before proceeding to framing.
