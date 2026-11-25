# Rush ID Maker v0.13.2 - Release Dossier

## Title
Advanced AI Phase 1: Print Operator Status State-Coherence Hotfix

## Abstract
v0.13.2 is a narrow Advanced AI Phase 1 hotfix discovered during representative real-photo UAT. v0.13.1 passed Windows technical acceptance and the normal/sharp real-photo AI quality case, but operator status became stale after printing because support-only raster-preparation telemetry was interpreted as a new active print task. v0.13.2 keeps the AI quality thresholds and image-processing behavior unchanged, adds an explicit print-submission start event, keeps raster-preparation telemetry background-only, and adds deterministic plus Windows automation regression coverage. Accepted protected baseline remains v0.12.121. Business Layer remains deferred.

## Introduction
The AI Photo Quality Inspector is advisory-only and local. Real-photo UAT confirmed a normal/sharp portrait as READY 100/100 with all six checks green. The same session exposed a separate operator-status coherence defect: Recent activity contained `Preparing print task -> Print task ready -> Preparing print task`, leaving Current status stale on preparation.

## Methods
- Preserve accepted baseline v0.12.121 and all v0.13.1 AI thresholds.
- Treat `Print raster preparation started` as retained technical evidence only.
- Emit `Print job submission started` / `Calibration print started` for authoritative operator-facing Preparing state.
- Preserve SUCCESS/ERROR print termination.
- Add PRINTSTAT-132-001 and AUTO-PRINTSTAT-132.
- Keep all six 100/125/150 scaling fixtures.
- Run protected-source, targeted, preflight, historical, fresh-extraction and Windows acceptance gates.

## Results
Engineering gates PASS: targeted `test:v0.13.2`; pilot preflight with 0 required failures and 5 expected non-Windows advisories; protected source with 57 accepted files unchanged, 7 authorized paths, and 0 failures; full historical regression 157/157 PASS. Authorized production scope relative to accepted v0.12.121 is the six existing AI Phase 1 paths plus `src/diagnostics/monitor.js`. AI thresholds are unchanged.

## Discussion
The defect is status classification, not print rendering or AI quality judgment. Raster generation occurs for support/preview workflows and is not authoritative evidence of a new printer submission. Separating support telemetry from print-attempt state prevents a completed Ready state from being overwritten while retaining the full sanitized technical trail.

## Traceability IDs
AIQUAL-130-001, AIQUAL-130-002, SCALE-130-001, REG-131-001, PRINTSTAT-132-001, BASELINE-132-001, and PKG-132-001 are mandatory release-specific contracts. The accepted protected baseline remains v0.12.121.

## Promotion gates
- PRINTSTAT-132-001 PASS.
- BASELINE-132-001 and PKG-132-001 PASS.
- One-Click all phases PASS with AUTO-PRINTSTAT-132 PASS.
- 100/125/150 scaling PASS with all six fixtures clean.
- Remaining real-photo AI UAT categories must still pass before Advanced AI Phase 1 is production-stable.

## Physical print decision
Physical Epson printing is not required for this hotfix because print raster/layout/PrintEngine/printer-handoff behavior is unchanged.

## Roadmap
After v0.13.2 technical acceptance, resume AI Phase 1 real-photo UAT. After threshold freeze, proceed to Advanced AI Phase 2. Business Layer remains deferred until AI production freeze.
