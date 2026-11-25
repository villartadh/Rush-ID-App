# Rush ID Maker v0.12.86 Release Dossier

## Release identity and status

**Release:** v0.12.86  
**Title:** Operator Status Deduplication + Print Readiness Layout Refinement  
**State:** Engineering candidate - operator UI correction  
**Accepted baseline:** v0.12.84  
**Rollback baseline:** v0.12.80  
**Frozen UI / physical-print behavior reference:** v0.12.69  
**Prior candidate not promoted:** v0.12.85

v0.12.85 passed its Windows one-click engineering gate, but operator review identified two inherited usability defects before promotion: redundant plain-language Recent activity rows and a visually fragmented Print readiness strip. v0.12.85 is preserved as evidence and is not promoted.

## Executive summary

v0.12.86 fixes only the operator-facing presentation reported after the v0.12.85 Windows run. Adjacent routine INFO events that resolve to the same operator meaning are coalesced in the visible Recent activity list, while warnings/errors and full sanitized technical evidence remain complete. The Print readiness strip is visually unified by removing the inherited blue sub-card treatment and the large competing green ready card, and the ready text is shortened to a concise state.

The 4x6 print raster, 1800x1200 pixel geometry, 300 DPI contract, Actual Size 100% behavior, layout engine, printer handoff, photo processing, persistence and physical-output behavior are not changed.

## Scope and protected contracts

In scope:
- coalesce adjacent identical routine INFO rows in the operator-facing App Status Recent activity projection;
- retain meaningful state transitions and all warning/error rows;
- keep complete sanitized technical evidence unchanged in the background;
- unify the Print readiness strip presentation;
- shorten the ready-state validation message so it no longer repeats raster/DPI/scale details already visible elsewhere;
- add regression coverage for both defects;
- run the native Windows UI/PDF gate and 100%/125%/150% scaling because visible UI changed.

Protected production baseline: v0.12.84. Exactly three production paths are authorized: `src/diagnostics/monitor.js`, `src/ui.css`, and `src/renderer.js`. All other accepted v0.12.84 production files must remain byte-identical.

Out of scope: print engine/raster generation, physical dimensions, DPI, margins, orientation, Windows printer handoff, photo processing, framing, package/layout calculations, History/Reprint, backup/restore, privacy behavior, Admin behavior, USB camera, and physical Epson output.

## Problem statement and root cause

The operator summary maps many distinct technical events to intentionally simpler plain-language states. v0.12.85 retained each technical event ID as a separate visible row, so multiple routine events could become identical operator sentences such as `Preparing print task` or `Package updated`. The technical events were valid; the projection lacked semantic coalescing.

The Print readiness strip inherited styling from an older two-card design. Its header retained a blue background while the ready validation rendered as a second large green status block. Combined with a separate Actual Size badge, the strip looked fragmented and repetitive even though its print data was correct.

## Methods / implementation

1. Preserve accepted v0.12.84 and the v0.12.85 evidence unchanged.
2. Add a bounded operator-event ID memory and semantic signature in `src/diagnostics/monitor.js`.
3. Coalesce only adjacent INFO events whose level/state/title/message/action are identical. Update the retained visible timestamp to the newest occurrence.
4. Never coalesce WARN or ERROR rows. Never alter the full technical diagnostic buffer.
5. Refine `#printReadinessPanel` CSS into one visual strip, make the inherited header background transparent, align metadata cleanly, and stack safely below 1280px effective width.
6. Render ready validation as compact success text rather than a competing green card.
7. Shorten the ready text to `Ready to print - N sheet(s).` while preserving all print computations.
8. Add focused regressions and exact accepted-source protection.

## Installation, update, and rollback

Keep v0.12.84 intact. Extract v0.12.86 to a separate folder and run `START-RUSH-ID-MAKER.bat`. If validation fails, stop using the candidate and return to v0.12.84. No data migration is introduced.

## Operator manual

1. Open the LDC and confirm Candidate v0.12.86, Accepted baseline v0.12.84, Rollback v0.12.80.
2. Run **Run One-Click Automatic Test**.
3. Run **Test All & Restore** because this release changes visible application layout.
4. Review App Status Recent activity. Repeated adjacent routine rows should be collapsed, while real transitions and warnings remain visible.
5. Review the Step 4 Print readiness strip at 100%, 125%, and 150%. It should read as one coherent status strip without a separate blue header card or large green ready card.
6. Confirm Windows returns to the original display scale.
7. Create a Support Archive and return it with its checksum for final acceptance review.

## Testing strategy and actual results

Focused source-level tests introduced for v0.12.86:
- operator-status semantic deduplication contract;
- Print readiness visual/layout contract;
- scoped production protection against accepted v0.12.84;
- current documentation hierarchy and packaging integrity;
- complete historical regression retained.

Current engineering results before Windows acceptance:
- focused v0.12.86 regressions: PASS;
- pilot/LDC preflight: PASS with 0 required failures and 4 expected non-Windows advisories;
- complete historical regression through v0.12.86: PASS;
- targeted LDC engineering session `LDC-20260929065029-ABE4A7`: SETUP/REGRESSION/UI_AUTOMATION contract/CLEANUP/REPORT PASS, overall PENDING HUMAN because live Windows PDF/UI/scaling was not requested in that targeted host run;
- full LDC engineering session `LDC-20260929065031-004A85`: SETUP/REGRESSION/FULL_REGRESSION/CLEANUP/REPORT PASS, native Electron UI/PDF correctly NOT APPLICABLE on the non-Windows engineering host;
- protected production source: PASS with 60 accepted v0.12.84 files byte-identical and exactly 3 authorized operator-UI files.

Native Windows UI/PDF/scaling evidence for the exact packaged v0.12.86 candidate remains pending and must not be inferred from prior releases.

## Automatic Test Gate and Print-to-PDF evidence

The existing Playwright/Electron journey and exact 6x4 Print-to-PDF proof remain mandatory. Print-to-PDF verifies the software rendering path only and does not imply Epson mechanical/driver output. Because visible Print-step UI changed, the native 100%/125%/150% scaling cycle is required again for v0.12.86.

## Acceptance and remaining operator checks

Promotion requires all engineering/source/package gates PASS plus:
- Windows one-click UI automation PASS;
- exact one-page 6x4 Print-to-PDF proof PASS;
- 100%, 125%, and 150% Windows scaling PASS for Rush ID Maker and LDC;
- verified restoration to the starting Windows scale;
- operator review confirming Recent activity is no longer redundantly repetitive;
- operator review confirming the revised Print readiness strip is coherent and readable;
- support archive privacy and integrity PASS.

No physical Epson test is required because no device-sensitive print behavior changes.

## Privacy, diagnostics, and evidence handling

The normal App Status view remains plain language. Coalescing affects only the operator projection. Full sanitized technical events remain in the retained background buffer, persisted logs, gate evidence and support archive. Warning/error visibility is never reduced by the coalescing rule.

## Known issues and limitations

- Native Windows acceptance for v0.12.86 is pending until the exact candidate is tested.
- Application-data Restore remains disabled pending a separately accepted release.
- Print-to-PDF is not a physical printer proof.
- Physical Epson and USB-camera validation remain separate future hardware gates unless device-sensitive behavior changes.

## Recovery and support

Operational recovery remains the intact accepted v0.12.84 folder. Preserve v0.12.85 and its support archive because they document the operator-review findings that led to this release.

## Traceability

| Requirement | Implementation | Automated evidence | Native/operator evidence |
| --- | --- | --- | --- |
| UI86-01 Remove redundant routine activity | `src/diagnostics/monitor.js` | `operator-status-deduplication-v0.12.86.test.js` | App Status review |
| UI86-02 Keep warnings/errors and full evidence | INFO-only coalescing + unchanged technical buffer | dedup regression + historical diagnostics | support archive audit |
| UI86-03 Unify Print readiness layout | `src/ui.css` | `print-readiness-layout-v0.12.86.test.js` | 100/125/150 screenshots |
| UI86-04 Reduce repeated ready wording | `src/renderer.js` | Print readiness regression | Step 4 review |
| UI86-05 Protect accepted print behavior | accepted v0.12.84 hash manifest | scoped protection + full regression + PDF proof | no physical print required |

## IMRAD technical report

### Introduction
Operator status should reduce complexity rather than repeat internal activity, and print readiness should present one clear decision state. The v0.12.85 Windows session exposed gaps in those two presentation contracts.

### Methods
The accepted source boundary was retained at v0.12.84. Only three operator-UI files were authorized. Semantic coalescing was limited to adjacent identical routine INFO projection rows. The Print readiness CSS was consolidated and ready text shortened without changing print calculations. Focused regressions were added before full historical and native gates.

### Results
Engineering verification before Windows acceptance is PASS: preflight has 0 required failures, the complete historical suite passes through v0.12.86, and targeted/full LDC engineering sessions are recorded above. Focused regressions demonstrate that consecutive identical routine Package/Print rows collapse, later real state transitions remain visible, and repeated warnings are preserved. The Print readiness contract demonstrates a transparent unified header, compact success state, responsive stacking, and continued source-level 4x6/300-DPI raster contract. Native exact-package results remain pending until Windows execution.

### Discussion
The design deliberately avoids deduplicating raw logs. It improves operator signal-to-noise while preserving support fidelity. The readiness change reduces visual competition rather than changing business or print semantics.

## Conclusions and recommendations

Do not promote v0.12.85. Validate v0.12.86 as the corrective candidate. If Windows one-click, PDF, native scaling, visual review and support integrity pass, v0.12.86 may supersede the current accepted v0.12.84 baseline.

## Checksums and evidence references

v0.12.85 operator-review support session: `LDC-20260929062424-74696F`.  
Support SHA-256: `40b5b9e86836cb1a1a021ba4a571b910c965a47c997e9a48921a7d387e9194f3`.  
Observed plain-language duplicates included consecutive `Preparing print task` and `Package updated` rows.  

v0.12.86 targeted engineering session: `LDC-20260929065029-ABE4A7`.  
v0.12.86 full engineering session: `LDC-20260929065031-004A85`.  
v0.12.86 source/handoff/support checksums are generated during packaging/runtime gates and remain separate artifacts.
