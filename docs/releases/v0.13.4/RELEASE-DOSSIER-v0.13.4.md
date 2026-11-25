# Rush ID Maker v0.13.4
## Advanced AI Phase 1: Real-Photo Quality Detection Hardening

**Status:** ENGINEERING CANDIDATE - local engineering gate PASS; Windows One-Click, exact-HWND/WGC scaling, and actual Step 2/YuNet representative real-photo rerun required before promotion.  
**Accepted protected baseline:** v0.12.121 - immutable.  
**Supersedes:** v0.13.3, rejected/not promoted after 3/7 representative AI quality categories failed.

## Abstract

v0.13.4 hardens the advisory-only local Photo Quality Inspector after v0.13.3 real-photo UAT exposed three false-READY conditions: soft/blurred portraits, facial overexposure that was hidden by whole-frame statistics, and strong mixed warm/cool illumination. The release adds exposure-normalized detail analysis, face-region highlight analysis, and left/right facial lighting-balance measurements. It preserves the existing local-only/no-auto-correction policy, accepted v0.12.121 workflow, History/Reprint semantics, frame/package logic, raster/PDF contracts, PrintEngine behavior, privacy controls, and six-fixture 100/125/150% Windows scaling gate. Business Layer work remains deferred until Advanced AI Phase 1 is validated and frozen.

## Introduction

### Background
v0.13.3 passed its technical source regression gate, but controlled real-photo UAT demonstrated that the Phase-1 quality engine could still classify materially defective portraits as `READY 100/100`. Promotion therefore remained blocked.

### Problem
The original inspector used global luminance/clipping and an absolute Laplacian-variance threshold. Those signals were insufficient for (1) soft images that retained enough absolute edge energy, (2) facial highlight loss occupying a minority of the frame, and (3) opposing warm/cool light across the face.

### Objectives
1. Prevent the proven blur false-READY outcome without turning normal dark photos into spurious blur failures.
2. Detect facial overexposure using a face-region signal in addition to whole-frame exposure statistics.
3. Detect materially uneven warm/cool side lighting across the face.
4. Preserve normal/reference, dark, low-resolution, and clear-glasses behavior from the controlled UAT set.
5. Preserve all accepted non-AI production contracts and keep the inspector advisory-only.

### Scope
Authorized product changes remain confined to the existing Advanced AI Phase-1 integration surface. No automatic retouching, face reshaping, background-processing change, layout change, print change, History/Reprint change, or Business Layer feature is introduced.

## Review of Related Technical Basis

The hardening uses deterministic local image statistics rather than cloud inference. Blur discrimination combines Laplacian edge variance with tonal dynamic range so edge energy is interpreted relative to available contrast. Exposure analysis uses both whole-frame statistics and a detector-aligned facial region because ID-photo usability depends primarily on preserved facial detail. Mixed-light detection uses a normalized red-blue opponent index and left/right facial luminance difference to surface opposing color-temperature illumination while reducing sensitivity to overall exposure.

## Methodology

1. Clone v0.13.3 into a new v0.13.4 working release; never edit the rejected candidate in place.
2. Preserve v0.12.121 as the authoritative protected baseline.
3. Add `normalizedDetail = laplacianVariance / dynamicRange` and require both the legacy absolute floor and normalized detail floor for sharpness PASS.
4. Map the existing normalized or pixel-space face box into the 96-pixel local sample, trim detector margins, and measure facial mean luminance plus bright/highlight ratios.
5. Split the usable facial-tone region left/right and calculate normalized warm/cool temperature delta and brightness-side delta. Require REVIEW only when both deltas indicate materially uneven mixed light.
6. Add explicit operator messages for facial overexposure and uneven warm/cool lighting.
7. Add AIQUAL-134-001 permanent regression coverage for normal, blur, dark, overexposed face, low resolution, clear eyewear, and mixed lighting.
8. Re-run targeted tests, pilot preflight, protected-source verification, full historical regression, packaging integrity, Windows One-Click, and 100/125/150% native scaling before promotion.

## Results

Local engine calibration against the same controlled seven-case UAT set now passes **7/7 intended classifications**, with **10/10 deterministic repeat runs per case**. The three v0.13.3 false-READY outcomes change to REVIEW while the four previously correct outcomes remain correct:

| Test | v0.13.3 | v0.13.4 calibrated expectation |
|---|---:|---:|
| AI-UAT-000 Original/reference | READY 100 | READY |
| AI-UAT-001 Soft/blurred | **READY 100 - FAIL** | **REVIEW** |
| AI-UAT-002 Dark/gloomy | REVIEW 70 | REVIEW |
| AI-UAT-003 Bright/overexposed | **READY 100 - FAIL** | **REVIEW** |
| AI-UAT-004 Low-resolution | REVIEW 80 | REVIEW |
| AI-UAT-005 Clear glasses | READY 100 | READY |
| AI-UAT-006 Mixed lighting | **READY 100 - FAIL** | **REVIEW** |

Local pilot preflight passes with **0 required failures and 5 host advisories** (YuNet, MODNet, WinApp CLI, Playwright runtime, and Electron binary are absent on this non-Windows engineering host). Protected-source verification passes against accepted v0.12.121: **57 unchanged files, 7 authorized changes, 0 failures**. The targeted current-release gate passes, and the full historical regression passes **159/159 package test groups**. Evidence is stored under `docs/releases/v0.13.4/evidence/`. Promotion is not implied by local calibration alone; native Windows One-Click, exact-HWND/WGC scaling, and actual Step 2/YuNet photo rerun remain mandatory.

## Discussion

The blur change is deliberately contrast-normalized rather than a simple increase of `minSharpness`, because the v0.13.3 dark sample had lower absolute Laplacian variance than the blurred sample while already being correctly rejected for exposure. Face-region exposure prevents a bright face from being diluted by a darker background. The mixed-light rule requires both color-temperature and luminance-side imbalance, reducing the risk of flagging ordinary one-sided neutral lighting solely because one cheek is brighter.

The engine remains advisory. Operator review remains authoritative, and the app does not automatically correct exposure, sharpness, color, framing, or identity.

## Conclusion

v0.13.4 addresses the three proven v0.13.3 AI-quality promotion blockers at the correct analysis layer while preserving the accepted v0.12.121 production core. It is an engineering candidate until the complete gate and representative Windows/real-photo evidence pass.

## Recommendations / Promotion Gates

- `npm run test:v0.13.4` must PASS.
- Pilot preflight must have zero required failures.
- Protected production source verification must PASS against accepted v0.12.121.
- Full historical regression must PASS.
- Windows One-Click must PASS SETUP / REGRESSION / UI_AUTOMATION / PDF_PRINT / CLEANUP / REPORT.
- Display Scaling Test All & Restore must PASS 100% / 125% / 150% with all six exact-HWND/WGC fixtures clean.
- The seven representative photo cases must be rerun in the actual Step 2 inspector and match the intended operator decisions, including stable repeat results.
- Physical Epson printing is not required because layout/raster/PrintEngine/printer-handoff sources are unchanged.
- Business Layer work remains deferred until Advanced AI Phase 1 is accepted and frozen.

Traceability: **AIQUAL-130-001**, **SCALE-130-001**, **REG-131-001**, **PRINTSTAT-132-001**, **HARNESS-133-001**, **AIQUAL-134-001**, **BASELINE-134-001**, **PKG-134-001**.
