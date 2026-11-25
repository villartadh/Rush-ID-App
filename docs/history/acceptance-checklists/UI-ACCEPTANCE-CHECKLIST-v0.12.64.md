# Rush ID Maker v0.12.64 UI Acceptance Checklist

## Diagnostic Monitor
- [ ] App starts with Diagnostic Monitor collapsed.
- [ ] Header remains visible with event count and **Expand** button.
- [ ] Expand reveals live events and Clear / Copy All / Save / Open log folder controls.
- [ ] Collapse returns to the compact header without stopping capture.

## Step-aware guidance
- [ ] Step 2 Keep Original after analysis says original background retained / review before Frame & Package.
- [ ] Step 2 processed cutout says processed result ready / review before Frame & Package.
- [ ] Step 2 never shows package-building instructions.
- [ ] Step 3 with no package asks the operator to add a package size or load a preset.

## Empty 4×6 preview
- [ ] Before any package exists, title is **4×6 Print Preview** (no “Sheet 0”).
- [ ] Sheet navigation is hidden while there are zero sheets.
- [ ] Empty preview guidance remains visible.
- [ ] Once a package creates one or more sheets, sheet title and navigation appear normally.

## Regression smoke
- [ ] Keep Original → Analyze Again state remains correct.
- [ ] Remove Background → Reprocess Cutout state remains correct.
- [ ] Auto Frame still reaches PASS on the known square fixture.
- [ ] Mixed package summary remains correct.
- [ ] Step 4 remains 1800×1200 @ 300 DPI.
- [ ] Print and History → Reprint still work.
