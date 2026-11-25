# Rush ID Maker v0.12.74 — Source Housekeeping & LDC Single-Click Launch Hardening

## Scope
- Reorganizes application/persistence source ownership with compatibility shims.
- Moves historical root records into categorized `docs/history/` directories.
- Adds repository/source ownership documentation.
- Fixes LDC launch usability so one normal click issues one Launch / Focus request and the LDC yields foreground to the main app.
- Preserves accepted production UI/layout/printing/reprint/privacy behavior.

## Safety
The accepted v0.12.73 source remains the rollback baseline. Frozen renderer, preload, HTML, CSS, layout and print files are hash-verified unchanged.
