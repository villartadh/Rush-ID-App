# Rush ID Maker v0.12.77 - App Brief

**Release:** v0.12.77 - Backup Validation Path + Evidence Metadata + Settings UI Hotfix  
**Accepted rollback:** v0.12.75  
**Failed predecessor:** v0.12.76  
**Frozen UI/print reference:** v0.12.69

## Problem
Windows acceptance of v0.12.76 proved backup creation but exposed three blockers: validating the operator-selected backup folder could report `backup-manifest.json was not found`, LDC/support metadata still identified stale baseline v0.12.73, and the new Backup & recovery disclosure header visually collapsed its title and helper text.

## Scope
- Resolve Validate Backup against the exact generated backup root.
- Suggest the most recently created backup root in the native folder picker.
- Safely accept a selected parent only when it contains exactly one Rush ID Maker backup; refuse ambiguous parents.
- Record accepted baseline v0.12.75 consistently in LDC session/gate evidence.
- Fix Backup & recovery disclosure-header spacing/wrapping while preserving full-row click and keyboard focus.
- Restore remains disabled.

## Protected contracts
No intentional change to photo processing, framing/Auto Frame, package/layout mathematics, 4x6/300-DPI output, physical-print integration, History/Reprint, single-instance launch/focus, or Admin/privacy authorization semantics.
