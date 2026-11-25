# Rush ID Maker v0.12.43 — Framing Workspace Fixes

## Changes

- Removed the redundant Step 3 Realtime Orientation Preview; Photo Framing & Adjustments is now the single authoritative ID-photo preview.
- Step 2 AI Guides now draw the detected face box, eye line, center line, and available landmark points on the full-photo preview.
- Enabling Step 2 AI Guides can initiate local face detection when no guide exists.
- Keep original background now hides cutout-specific controls because background removal is not needed in that mode.
- Face detection preserves YuNet landmark data for downstream guides and quality analysis.
- Auto Frame now explicitly applies the guided crop, resets manual pan, and uses detected eye-line roll correction when available.
- Automatic framing targets a practical head-size ratio when source geometry permits.
- Step 3 zoom supports up to 5× while preserving centered zoom behavior.
- Added regression coverage for the framing-workspace fixes.

## Preserved

- Original → Processed → Framing → Package → Print architecture.
- 4×6 / 1800×1200 / 300 DPI / 6 × 2×2-inch physical print baseline.
- No proprietary PhotoID Studio code, assets, or models.
