# Rush ID Maker v0.12.104
## Display Scaling Protected-Baseline Loader Hotfix

**State:** Engineering candidate - Windows acceptance pending  
**Accepted baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**Rejected predecessor:** v0.12.103  
**Production source delta vs accepted v0.12.101:** only `src/index.html` and `src/ui.css` remain authorized from the Step 3 UI release; v0.12.104 adds no new production `src/` changes.

## Abstract

v0.12.104 repairs an acceptance-blocking defect in the Windows display-scaling evidence runner. The v0.12.103 standard One-Click gate passed, but the required scaling test failed before creating a scaling session with `ReferenceError: loadProtectedManifest is not defined`. Root cause analysis found that `display-scaling-runner.js` called `loadProtectedManifest()` without importing it from `protected-contracts.js`. v0.12.104 imports the loader, routes baseline resolution through a directly testable helper, and adds `SCALE-104-001` so the loader is executed during non-Windows engineering tests before any Windows release handoff. The changed Step 3 scaling fixture from v0.12.103 remains intact. A new Epson physical print is not required because layout, raster, print-engine, and printer-handoff production source are unchanged.

## Introduction

The roadmap is currently in the operator-efficiency UI refinement phase. v0.12.102 introduced the Step 3 Frame & Package hierarchy and preset-management cleanup, but its scaling evidence metadata was stale. v0.12.103 repaired that metadata and redirected scaling evidence to the `frame-package-preset-management` fixture.

During Windows acceptance, the v0.12.103 standard One-Click Automatic Test Gate passed all six phases, including `AUTO-RPR-001` and `AUTO-PDF-001`. The separately required scaling gate then failed immediately with `loadProtectedManifest is not defined`. Because the failure occurred before `SessionStore` construction, no new scaling session was created.

## Methods

### Non-destructive release process

The exact v0.12.103 Source Candidate was cloned into v0.12.104. v0.12.103 remains immutable and rejected.

### Runtime fix

`tools/ldc/lib/display-scaling-runner.js` now imports both `ROOT` and `loadProtectedManifest` from `protected-contracts.js`.

Baseline lookup is routed through:

`resolveAcceptedBaseline()`

which returns:

`loadProtectedManifest().acceptedBaseline`

The scaling gate then uses that resolved value before constructing its `SessionStore`.

### New regression

`SCALE-104-001` loads the display-scaling runner as a Node module, executes `resolveAcceptedBaseline()`, and requires exact result `0.12.101`. This directly detects the missing-import class that escaped v0.12.103.

### Preserved evidence path

The primary Windows scaling fixture remains:

`frame-package-preset-management`

It validates the operator-visible Step 3 controls:

- Package presets
- Load preset
- Manage presets
- Save current package
- Delete selected preset
- Sheet layout

The historical Print readiness scaling fixture remains secondary evidence.

### Protected production scope

Accepted production baseline remains v0.12.101:

- expected production files: 63
- unchanged required files: 61
- authorized production paths: `src/index.html`, `src/ui.css`
- new v0.12.104 production authorization: none

## Results

Engineering validation completed on the v0.12.104 candidate:

- `SCALE-104-001` PASS: the display-scaling runner imports and executes the protected-baseline loader and resolves accepted baseline `0.12.101`.
- Preflight PASS with 0 required failures and 4 expected non-Windows advisories.
- v0.12.104 release-specific suite PASS.
- Full historical/current regression PASS: 137/137 package test groups.
- Targeted LDC session `LDC-20261001141521-365F63`: 56/56 command results PASS; SETUP, REGRESSION, UI_AUTOMATION, CLEANUP, and REPORT PASS; native Windows PDF/scaling acceptance remains external.
- Full LDC session `LDC-20261001141531-289A4D`: 57/57 command results PASS; FULL_REGRESSION PASS; Windows-native UI/PDF/scaling remains external on the engineering host.
- Protected production source PASS: baseline v0.12.101, 63 expected/actual files, 61 unchanged, exactly 2 authorized carried-forward UI files (`src/index.html`, `src/ui.css`), 0 failures.

Windows acceptance remains external and requires two evidence sessions:

1. Standard One-Click Automatic Test Gate with all six phases PASS, including `AUTO-RPR-001` and `AUTO-PDF-001`.
2. Windows 100% / 125% / 150% Display Scaling Test All & Restore with baseline v0.12.101, primary fixture `frame-package-preset-management`, all target scales PASS, and original scale restored.


## Discussion

The defect was not in Rush ID Maker production UI, package math, print geometry, or the Step 3 preset-management changes. It was a missing dependency import in LDC evidence tooling. The standard gate therefore could pass while the separate scaling gate failed before session creation.

The v0.12.104 regression closes that gap by executing the baseline loader directly during normal engineering tests. This keeps the operator-facing scaling workflow aligned with the accepted protected baseline and prevents a free-variable ReferenceError from reaching Windows acceptance again.

## Conclusion

v0.12.104 is a narrow release-control hotfix. It preserves the Step 3 UI work and accepted production behavior while making the scaling baseline loader runtime-safe and testable.

Promotion requires both Windows evidence sessions to PASS. v0.12.103 remains rejected.

## Recommendations / Next Roadmap Item

After v0.12.104 acceptance, proceed to the already documented **Settings/Admin density and operator hierarchy** UI review. CRM, pricing/cashier, sales reporting, and other larger business features remain deferred to separate scoped releases.

A new physical Epson print is not required for v0.12.104 because production layout and print sources are unchanged.
