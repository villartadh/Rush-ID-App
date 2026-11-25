# Rush ID Maker v0.13.0 - Advanced AI Phase 1: Local Photo Quality Inspector Foundation

**Release state:** ENGINEERING CANDIDATE / WINDOWS ACCEPTANCE PENDING  
**Accepted protected baseline:** v0.12.121  
**Phase:** Advanced AI - Phase 1  

## Abstract
v0.13.0 begins the Advanced AI roadmap with a local, advisory-only Photo Quality Inspector. The inspector evaluates image resolution, exposure/clipping, contrast, sharpness, face-detection confidence, eye/landmark availability, and framing readiness when available. It never changes image pixels automatically. The accepted v0.12.121 manual workflow remains the protected fallback. Six production paths are authorized: five narrow integration files plus one new quality-inspector module. Existing background removal, manual framing, History/Reprint, Settings/Admin, persistence, layout, PDF/print, and printer-handoff behavior remain protected.

## Introduction
The accepted v0.12.121 release freezes the core operator workflow. The roadmap now enters Advanced AI before Business Layer development. The first AI capability must improve operator decision support without introducing irreversible edits or weakening the proven manual workflow. Phase 1 therefore focuses on detecting quality risks and explaining them before any automatic correction capability is considered.

## Methods
- Added `src/photo/photo-quality-inspector.js` as a deterministic local analysis module.
- Downsamples the selected photo locally for exposure, clipping, contrast, tonal range, and Laplacian sharpness analysis.
- Reuses existing local face-analysis signals for face confidence and eye/landmark readiness.
- Reuses framing-quality state when available for crop/readiness warnings.
- Exposes computation only through the sandboxed `RendererComputeService`/preload bridge.
- Adds an operator-first Step 2 panel with READY / ANALYZING / REVIEW status, check summaries, and collapsed details.
- Explicitly marks the feature advisory-only; no automatic photo-correction control exists.
- Extends native 100/125/150% display-scaling acceptance with a sixth `ai-photo-quality-inspector` WGC fixture.
- Protects accepted v0.12.121 with a 63-file baseline and six authorized Phase 1 paths.

## Results
Final local engineering evidence is green:
- AIQUAL-130-001 - deterministic inspector engine PASS.
- AIQUAL-130-002 - advisory-only Step 2 UI and sandbox bridge PASS.
- SCALE-130-001 - sixth native scaling-fixture contract PASS.
- BASELINE-130-001 - accepted v0.12.121 baseline synchronization PASS.
- PKG-130-001 - 91 required IDs / 41 registered command files PASS.
- Targeted release suite: PASS.
- Pilot preflight: PASS with 0 required failures and 5 expected non-Windows/runtime advisories.
- Protected production source: PASS; 58 accepted files unchanged, exactly 6 authorized AI Phase 1 paths, 0 failures.
- Full historical regression: PASS, 155/155 package groups.
- Windows One-Click, native 100/125/150% evidence, and real-photo operator UAT remain pending before promotion.

## Discussion
This release intentionally does not perform automatic enhancement, beauty retouching, skin modification, exposure correction, background correction, or framing changes. It establishes a stable advisory interface and deterministic evidence model that later AI phases can consume. The operator remains responsible for accepting or rejecting warnings, and the existing manual workflow remains available even when quality inspection cannot complete.

The quality score is an internal operator aid, not a legal or government-photo compliance certificate. Authority-specific requirements remain outside Phase 1 unless later added as explicit, versioned rule profiles. Synthetic tests validate deterministic behavior, but real-photo UAT is still required to calibrate thresholds across normal studio, gloomy, bright, soft, low-resolution, glasses, and difficult-lighting portraits.

## Conclusion
v0.13.0 establishes the first Advanced AI subsystem while preserving the accepted core workflow. All local engineering gates pass. Promotion still requires exact packaged Windows One-Click and 100/125/150% scaling evidence, including the sixth AI-quality fixture, plus operator spot-checks on representative real photos.

## Recommendations / next gate
1. Fresh-extract the exact Source Candidate and rerun targeted/protection checks.
2. On Windows, require One-Click SETUP/REGRESSION/UI_AUTOMATION/PDF_PRINT/CLEANUP/REPORT all PASS.
3. Run Display Scaling Test All & Restore at 100/125/150%; all six fixtures must report zero issues.
4. Verify the AI inspector is visible/readable, is not stuck at WAITING, shows advisory-only wording, populates quality checks, keeps details collapsed by default, and has no clipping/overflow.
5. Conduct real-photo UAT using sharp, soft, dark, bright, low-resolution, glasses, and difficult-lighting portraits before treating thresholds as production-stable.
6. After Phase 1 acceptance, proceed to Advanced AI Phase 2: intelligent face/subject positioning and framing recommendations. Do not begin Business Layer yet.

## Physical-print requirement
Physical Epson printing is not required for v0.13.0 because layout, raster generation, PrintEngine, PDF geometry, and printer-handoff source remain unchanged. Existing PDF and print gates remain mandatory.
