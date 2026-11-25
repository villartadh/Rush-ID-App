# Rush ID Maker v0.12.33 — Current State

## Workflow

The operator workflow remains four steps:

1. Photo
2. Review
3. Package
4. Print

## Template selection

Package is the authoritative location for built-in and custom ID template selection. A live custom draft is authoritative only while the operator is explicitly creating a one-time custom template or editing the currently selected saved custom template. An open custom-template builder cannot override a built-in template selection.

Selecting a template invalidates Package and downstream Print state only; it no longer sends the operator back to Review.

## Realtime Orientation Preview

Re-entering Package synchronizes the selected template, orientation cards, Realtime Orientation Preview, dimensions, and package summary. Changing Auto/Portrait/Landscape refreshes those derived views immediately.

## Diagnostics

The continuous session logging behavior from v0.12.32 is preserved.

## Printing

The confirmed physical print baseline remains unchanged: 4×6 paper, 1800×1200 raster, 300 DPI, Actual Size/100%. No print raster/layout mathematics were intentionally changed for this release.

## Verification

The new v0.12.33 template/orientation synchronization contract passes. Full `npm test` verification and fresh physical 4×6 operator verification remain required for the release checkpoint.
