# Rush ID Maker v0.12.77 - Acceptance Record

**Release:** Backup Validation Path + Evidence Metadata + Settings UI Hotfix  
**Decision:** ACCEPTED CURRENT BASELINE for subsequent development  
**Acceptance date:** 2026-09-28  
**Environment:** Windows 11 reference machine

## Evidence that closed acceptance
- LDC Targeted and Full controlled sessions passed their required automated phases and remained correctly `PENDING HUMAN` until operator review.
- Support archives/checksums were verified and v0.12.75 was consistently recorded as the accepted baseline for the v0.12.77 candidate.
- Create Backup succeeded on Windows.
- Validate Backup succeeded against the generated backup/root-selection contract after the v0.12.76 failure was corrected.
- Backup & recovery disclosure title/helper spacing passed operator visual review at Windows 100%, 125% and 150% display scaling.
- Source protection and the complete historical regression suite passed; accepted framing, layout, printing, History/Reprint, Admin/privacy and launcher contracts were preserved.

## Baseline roles after acceptance
- **Accepted engineering/product source baseline:** v0.12.77
- **Frozen UI/print behavior reference:** v0.12.69
- **Previous rollback:** v0.12.75
- **Superseded/rejected predecessor:** v0.12.76

## Promotion rule
New development must clone v0.12.77 and must not modify the accepted folder in place. Physical printer correctness and any future release-specific native/device cells remain separately gated when affected.
