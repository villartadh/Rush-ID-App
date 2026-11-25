# Rush ID Maker Local Development Control - v0.12.75

## Release purpose

v0.12.75 is a packaging-only corrective release for the v0.12.74 housekeeping candidate. It preserves the v0.12.74 product/source hierarchy and single-click LDC behavior, but repairs the release package so the current canonical LDC guide is always present after fresh extraction.

## Required LDC behavior

- Candidate is v0.12.75.
- Accepted rollback baseline remains v0.12.73 until Windows acceptance passes.
- v0.12.69 remains the frozen UI/print behavior reference.
- Protected source verification must report zero unauthorized failures.
- Targeted Gate must settle to `PENDING HUMAN` after automated phases pass.
- One normal click on **Launch / Focus Rush ID Maker** must issue one launch/focus request; a double-click must not be required and duplicate visible main windows must not be created.
- Support archive creation must remain local, sanitized, hashed, and operator initiated.

## Packaging contract

The distributed source ZIP must contain, at minimum:

- `docs/releases/LDC-v0.12.75.md`
- `UI-ACCEPTANCE-CHECKLIST-v0.12.75.md`
- `RELEASE-NOTES-v0.12.75.md`
- `APP-BRIEF-v0.12.75.md`
- `TEST-REPORT-v0.12.75.md`
- `USER-MANUAL-v0.12.75.md` and PDF
- `IMRAD-TECHNICAL-REPORT-v0.12.75.md` and PDF

The fresh-extraction verification test must fail when any required current-release document is missing.
