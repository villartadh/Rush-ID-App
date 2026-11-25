# Rush ID Maker v0.12.102 - Frame & Package Control Hierarchy + Preset Management

## Abstract
v0.12.102 is a narrowly scoped Step 3 operator-efficiency release based on the accepted v0.12.101 baseline. The release reduces control density in Frame & Package without changing package calculations, preset storage, History/Reprint, raster generation, print geometry, or printer handoff. Preset Load remains immediately visible for fast counter work, while Save/Delete management moves behind a dedicated Manage presets disclosure. The Standard/Advanced layout disclosure is relabeled Sheet layout to clarify the Template -> Package -> Sheet layout hierarchy. Existing element IDs are preserved to maintain automation and renderer contracts. Production changes are authorized only in `src/index.html` and `src/ui.css`.

## Introduction
The accepted UI audit identified remaining Step 3 debt: package controls become long when template tools, package presets, and manual sheet spacing are all available. After v0.12.101 synchronized the accepted baseline, the next documented UI pass is package-step density and preset management. CRM, pricing, sales reporting, cashier functions, and broader business workflows remain explicitly out of scope.

## Methods
The exact accepted v0.12.101 source is cloned non-destructively. A protected baseline manifest covers all 63 production `src/` files. Only `src/index.html` and `src/ui.css` are authorized to differ. The markup keeps the existing preset and package control IDs. Preset Load remains in the primary row; Save and Delete are grouped under `Manage presets`. `Advanced layout` is presented as `Sheet layout` while retaining `#packageOptions` and existing Rush/Standard/Advanced visibility behavior. Release-specific tests protect the hierarchy, IDs, responsive styling, baseline scope, LDC metadata, package integrity, and the full historical suite.

## Results
Engineering verification passed. Preflight completed with 0 required failures. Release-specific v0.12.102 tests passed, including PKG-102-001/002/003. The complete historical/current regression passed 135/135 package test groups. Targeted LDC session `LDC-20261001112943-5FEE46` completed 54/54 command results PASS. Full LDC session `LDC-20261001112945-8A5C61` completed 55/55 command results PASS with FULL_REGRESSION PASS. Protected production source reconciled 63 files: 61 unchanged from accepted v0.12.101, exactly 2 authorized changes (`src/index.html`, `src/ui.css`), and 0 failures. Native Windows UI automation, visual review, Print-to-PDF, and 100/125/150% scaling remain the external acceptance cells. A new physical Epson print is not required because layout-engine, raster, print-engine, printer-profile, and printer-handoff source are unchanged.

## Discussion
The change targets visual scanning and action hierarchy rather than feature count. Fast-path preset loading stays visible while destructive and maintenance actions are progressively disclosed. This follows the established operator-first rule that the main workspace owns current-task controls and optional administration should not compete with the primary action. Preserving IDs and renderer functions limits regression risk.

## Conclusion
v0.12.102 may be promoted only if the exact candidate proves two authorized production changes, no other production-source drift, all required automated tests pass, the Windows UI remains usable at required scaling levels, and Print-to-PDF remains unchanged.

## Recommendations
After acceptance, the next documented UI-debt review is Settings/admin density and destructive-action hierarchy. CRM/pricing/reporting should remain separately scoped and evidence-driven.
