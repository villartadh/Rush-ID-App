# Rush ID Maker v0.12.29 — Test Report

## Purpose

Fix the custom ID template persistence defect demonstrated during v0.12.28 testing.

## Observed defect

A custom template could appear to save successfully, but the selector would remain on the previous template and the saved template could disappear when the template list was reopened.

## Root cause

The v0.12.28 save path persisted the canonical template representation containing `widthIn`/`heightIn` and `sourceWidth`/`sourceHeight`. The read path then passed that object back through a normalizer that expected editable `width`/`height` fields. Normalization therefore failed, and the read function returned an empty custom-template list.

## Fix

v0.12.29 accepts both representations:

- editable input: `width`, `height`, `unit`
- persisted canonical data: `widthIn`, `heightIn`, `sourceWidth`, `sourceHeight`, `unit`

The round-trip contract now verifies save → localStorage → read → restore with the same ID and physical dimensions.

## Automated validation

Full `npm test` completed successfully.

New regression:

`PASS: v0.12.29 custom template persistence round-trip contract`

## Hardware/UI status

The attached user video was reviewed. This release addresses the template persistence/selection defect shown there. A fresh Electron UI test is still required on the user's Windows installation to confirm the visual workflow after installation.
