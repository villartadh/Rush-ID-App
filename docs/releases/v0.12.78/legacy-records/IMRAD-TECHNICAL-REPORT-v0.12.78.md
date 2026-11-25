# Rush ID Maker v0.12.78 - Technical Project Report

## Abstract
Rush ID Maker v0.12.78 introduces a one-click Automatic Test Gate for the project's Electron/Windows application while preserving the accepted v0.12.77 product behavior. The release adapts the mature Explore Camotes LDC session/evidence pattern through an Electron-specific adapter using pinned Playwright Core 1.63.0. The design launches a session-isolated test application profile, executes a versioned non-destructive UI plan, records per-step assertions and screenshots, captures a Playwright trace and safe interaction/runtime evidence, verifies run-owned cleanup, and blocks visual evidence from an upload-ready support archive until an operator reviews its pixels. Source protection permits only one production-source modification in `src/main.js` to establish the validated test-only `userData` path before the Electron single-instance lock. Engineering focused tests, source preflight and the complete historical suite pass. Non-Windows LDC verification correctly labels the live Electron automation journey not applicable rather than reporting a false UI success. Native Windows execution and operator visual-review evidence remain pending before release acceptance.

## Introduction
### Background
Rush ID Maker has progressively added strict versioning, a persistent Diagnostic Monitor, protected production contracts, a Local Development Control, one-click startup, evidence sessions, backup validation and reproducible release packaging. Operator acceptance still required repeated manual UI walkthroughs and manual correlation of recordings, logs and support archives.

### Problem
Repeated manual interaction is slow and can leave gaps between an operator action, the application's background state and the evidence package. Website work in Explore Camotes demonstrated a useful Automatic Test Gate pattern, but Rush ID Maker requires an adapter appropriate to Electron and Windows rather than browser-only automation.

### Objectives
The release aims to (1) start mapped UI acceptance from one LDC control; (2) use deterministic Playwright Electron automation; (3) isolate automated data from the production profile; (4) correlate screenshots, trace, safe interactions, runtime logs and assertions by session ID; (5) verify cleanup; and (6) preserve human/device status for native dialogs and physical printing.

### Scope and limitations
v0.12.78 automates a non-destructive renderer smoke journey. It does not automate native file/folder/print dialogs, Admin PIN entry, real customer photos, physical print inspection or Windows OS display scaling. Standalone video is not implemented; per-step PNG screenshots and Playwright trace are the v0.12.78 visual evidence format.

## Review of Related Systems / Guidance
The release adapts the project's accepted Explore Camotes LDC concept: versioned sessions, deterministic mapped automation, separate phase results, correlated evidence, verified cleanup and privacy-aware support archives. Playwright's Electron support provides programmatic Electron launch and renderer-page control, while its tracing facility records screenshots/snapshots useful for post-run review. The project discipline requires human/device cells to remain pending when automation cannot prove them.

## Methods
### Architecture
```text
Rush ID Maker LDC
   -> one-click Automatic Test Gate
      -> versioned v0.12.78 plan
         -> Playwright Core Electron adapter
            -> isolated Rush ID Maker test userData
            -> renderer assertions/actions
            -> per-step screenshots + trace
            -> safe interaction metadata + app logs
      -> verified cleanup
      -> session/gate report
      -> operator visual review
      -> sanitized support ZIP
```

The installed Electron runtime is reused; `playwright-core` is pinned separately and does not change the product rendering engine. Test-only `userData` is accepted only when its path is inside the active automation evidence root and is set before the single-instance lock.

### Privacy controls
The automated plan contains no `fill` or `type` actions. Event instrumentation records safe control identity, focus/navigation and non-printable key metadata; printable content is redacted. Screenshots/trace are treated as unreviewed visual evidence until explicit local approval. Support archive creation blocks when captured visuals lack that approval.

### Testing
Verification uses focused v0.12.78 tests, source preflight, complete historical regression, LDC Targeted/Full gates and final fresh-extraction verification. On non-Windows engineering infrastructure, live Electron UI automation is `NOT APPLICABLE`; Windows native evidence is required for acceptance.

## Results
Focused v0.12.78 automation/LDC/source-protection/package contracts passed. Source preflight passed with zero required failures. The complete historical regression suite passed through v0.12.78. Production-source protection reported 62 accepted v0.12.77 files unchanged, one authorized test-isolation change and zero failures. Engineering LDC gates settled `PENDING HUMAN`; the Full Gate correctly recorded live Playwright Electron UI automation as `NOT APPLICABLE` on the non-Windows host while setup, regression, full regression, cleanup and report phases passed. Windows live Playwright evidence remains pending and is not inferred from these engineering results.

## Discussion
The design reduces repetitive operator clicking without allowing automation to overstate device evidence. Test-data isolation is the central safety property: automated UI actions cannot use the normal application profile. The visual-review checkpoint recognizes that screenshots and trace pixels are outside ordinary text redaction. The principal limitation is platform coverage: the production acceptance target is Windows, so the real Electron journey must still be proven there. Native dialogs and physical printing require future Windows UI adapters or continued operator validation.

## Conclusions
v0.12.78 establishes a controlled Electron Automatic Test Gate foundation without changing accepted photo/layout/print behavior. Engineering evidence supports the implementation and regression safety, but the candidate remains pending until its real Windows Playwright journey and visual-evidence workflow pass.

## Recommendations
Run the Windows v0.12.78 checklist on the exact packaged candidate. If accepted, future releases can incrementally map more safe renderer journeys. Add native Windows UI automation only for specific OS-owned dialogs with explicit privacy controls; keep physical-output correctness separate from software-click automation.

## References
1. Microsoft/Electron and Playwright project documentation for Electron application automation and tracing.
2. Rush ID Maker Strict App Development Discipline and versioned project release records.
3. Explore Camotes 2.0 LDC Automatic Test Gate practices used as the session/evidence reference pattern.
