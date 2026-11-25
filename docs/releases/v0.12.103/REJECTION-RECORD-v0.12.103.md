# Rush ID Maker v0.12.103 - Rejection Record

**Release:** v0.12.103 - Display Scaling Baseline + Step 3 Evidence Hotfix  
**State:** REJECTED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.101  
**Immediate rollback/reference:** v0.12.100  

## Evidence reviewed

The standard Windows One-Click Automatic Test Gate session
`LDC-20261001135614-F3FC19` completed successfully:

- SETUP PASS
- REGRESSION PASS
- UI_AUTOMATION PASS
- PDF_PRINT PASS
- CLEANUP PASS
- REPORT PASS
- 56/56 command results PASS
- 29/29 Playwright/Electron steps PASS
- `AUTO-RPR-001` PASS
- `AUTO-PDF-001` PASS
- protected production source PASS: 63 expected/actual, 61 unchanged,
  2 authorized (`src/index.html`, `src/ui.css`), 0 failures

Support ZIP SHA-256:

`1c8461735f9d813b45c5d94cc3d90bd54758a54bbf4d780d3eeb8d67ed340327`

Independent archive review found 1,179 manifest-listed evidence files with
zero missing, size, or SHA-256 mismatches. The only additional ZIP entry was
`support-archive-manifest.json`.

## Acceptance-blocking failure

The separately required Windows Display Scaling gate did not start.

Operator-visible failure:

`Scaling test did not complete`

`loadProtectedManifest is not defined`

The scaling runner failed before a new scaling session could be created, so
the LDC still displayed the previous successful One-Click session as the
latest controlled session.

## Root cause

`tools/ldc/lib/display-scaling-runner.js` called:

`loadProtectedManifest().acceptedBaseline`

but imported only `ROOT` from `./protected-contracts`.

The required `loadProtectedManifest` symbol was not imported, producing a
runtime `ReferenceError` before `SessionStore` construction.

## Disposition

v0.12.103 is rejected even though its standard One-Click gate passed.

The Step 3 production UI remains valid and is carried forward unchanged.
The next release must:

1. import and runtime-test the protected-baseline loader;
2. preserve the corrected Step 3 scaling fixture;
3. rerun the standard One-Click gate;
4. rerun Windows 100% / 125% / 150% scaling with restore;
5. keep accepted baseline v0.12.101 and the exact two authorized UI paths.

No in-place patch to v0.12.103 is permitted.
