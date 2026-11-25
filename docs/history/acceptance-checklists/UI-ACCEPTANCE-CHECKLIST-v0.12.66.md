# UI Acceptance Checklist — v0.12.66

## Startup
- [ ] `npm test` passes through v0.12.66.
- [ ] `npm run pilot:preflight:full` passes on the target workstation.
- [ ] Diagnostic Monitor starts collapsed.
- [ ] Expand shows startup events already captured.

## Review / Step 2 regression
- [ ] Keep original → Analyze Photo → Analyze Again.
- [ ] Remove background → Remove Background → Reprocess Cutout.
- [ ] Switching back to Keep original restores the original preview and correct CTA.

## Frame & Package
- [ ] Auto Frame can reach PASS on the known square source.
- [ ] Mixed Package 1 shows 5 × 2×2 + 4 × 1×1 = 9 photos / 1 sheet.
- [ ] Right rail shows mixed-size package facts correctly.

## Print hierarchy
- [ ] Actual 4×6 preview is the dominant Step 4 content.
- [ ] One-sheet package hides sheet navigation.
- [ ] Multi-sheet package shows working Previous / Next navigation.
- [ ] Print readiness strip is compact and readable.
- [ ] Print is visually dominant.
- [ ] Printer tools starts collapsed; Print Test Page is inside it.
- [ ] Normal physical 4×6 print succeeds.

## Settings / accessibility
- [ ] Administrator access is visually separate from Privacy & data management.
- [ ] Privacy & data management is collapsed by default.
- [ ] Tab through Step 4, Settings, and Diagnostic Monitor; focus ring remains visible.
- [ ] Spot-check 100%, 125%, and 150% Windows display scaling if available.

## Reprint
- [ ] History → Reprint routes to Step 3 review.
- [ ] Reprint reaches Step 4 with the same package/sheet count.
- [ ] Reprint physical print submits successfully.
- [ ] Export Diagnostic Monitor log after the run.
