## Current roadmap — 2026-12-22

Advanced AI Phase 1 is accepted in immutable v0.13.6 (aa83823d538a0181d9f05f205c6d2f6f6c5f8968); see [owner acceptance #1](https://github.com/villartadh/Rush-ID-App/issues/1). v0.12.121 remains protected and v0.13.5 was not promoted. Current scope is the v0.14.0 Business pilot, generated from the v0.13.6 root package. Prioritize installer preservation, clean Windows prerequisites, operator photo-to-order, native export, retention/rollback and applicable physical print acceptance before promotion. Track exit criteria in [#2](https://github.com/villartadh/Rush-ID-App/issues/2). Later AI phases remain deferred, not silently accepted or deleted.

---

Historical records below are retained verbatim; they are not current instructions.

## Current v0.13.6 candidate
Mixed-lighting advisory repair; development checkpoint d92b654 passed hosted Windows seven-photo test (8/8). Exact v0.13.6 engineering and native acceptance pending. See [release dossier](docs/releases/v0.13.6/RELEASE-DOSSIER-v0.13.6.md).

## v0.13.5 immediate gate
Validate the new focused seven-photo UAT on Windows, then complete standard One-Click and 100%/125%/150% exact-HWND/WGC acceptance. Do not begin Business Layer work until Advanced AI Phase 1 is accepted/frozen.

# Rush ID Maker v0.13.4 - Current Advanced AI Candidate

Accepted protected baseline: **v0.12.121**. The three proven Phase-1 false-READY defects are now corrected at the local engine layer, with targeted tests PASS, full historical regression 159/159 PASS, and controlled UAT calibration 7/7 PASS. Remaining v0.13.4 work is native Windows One-Click, 100/125/150% exact-HWND/WGC scaling, and actual Step 2/YuNet representative UAT. After those pass, freeze Advanced AI Phase 1 before starting the next AI phase. Business Layer remains deferred until AI production freeze.

# Rush ID Maker v0.13.3 - Current Advanced AI Candidate

Accepted protected baseline: **v0.12.121**. Current phase remains **Advanced AI Phase 1 before Business Layer**. v0.13.3 is a narrow hotfix discovered during real-photo AI UAT: preserve the proven normal/sharp AI result, fix print operator-status coherence, then resume the remaining Phase 1 UAT categories. After Phase 1 threshold acceptance, proceed to Phase 2 intelligent face/subject positioning and framing recommendations. Business Layer remains deferred until AI production freeze.

# Rush ID Maker v0.13.1 - Engineering Candidate

Accepted protected baseline: **v0.12.121**. v0.13.0 is **REJECTED / NOT ACCEPTED** because Windows One-Click REGRESSION still executed four direct 0.12-line semver assertions and two stale v0.12.119 baseline/protection assertions. v0.13.1 is a harness-only rollover repair; the proven Advanced AI Phase 1 Photo Quality Inspector product/UI bytes are carried unchanged. Windows acceptance and representative real-photo AI UAT remain pending. Business Layer remains deferred until AI freeze.

# Rush ID Maker Roadmap

## Current candidate: v0.13.0 - Advanced AI Phase 1: Local Photo Quality Inspector Foundation

Accepted protected baseline: **v0.12.121**. Core operator workflow is frozen. Current phase is Advanced AI before Business Layer. Phase 1 is advisory-only quality inspection; automatic correction is explicitly out of scope.

## Advanced AI sequence
1. **Phase 1 - Local Photo Quality Inspector (v0.13.0 candidate)**: resolution, exposure/clipping, contrast, sharpness, face/eye readiness, framing warnings, confidence/operator review.
2. **Phase 2 - Intelligent positioning/framing recommendations**: operator-controlled suggestions only.
3. **Phase 3 - Advanced local background processing**: difficult hair, ears, glasses, shadows, fallback preserved.
4. **Phase 4 - Controlled correction**: exposure, white balance, contrast, saturation/skin-tone normalization without identity-changing beauty effects.
5. **Phase 5 - AI Prepare integration**: assess -> frame -> background -> correction -> readiness review with Original/AI Result/Manual Correction/Reset.
6. **AI production freeze**: reference-image corpus, performance/privacy evidence, Windows/DPI gates, real-photo UAT.
7. **Business Layer only after AI freeze**.

# Rush ID Maker Roadmap

## Current candidate: v0.12.121 - One-Click Hidden-State Automation Action Support Hotfix

Accepted protected baseline: **v0.12.119**. v0.12.120 scaling proved the final pre-AI App Status UI across 100/125/150%, but One-Click was rejected because the automation runner lacked the standalone `assertHidden` action used by AUTO-014F. v0.12.121 repairs only that acceptance harness contract. After promotion, freeze the core operator workflow and begin **Advanced AI before the Business Layer**.

# Rush ID Maker Roadmap

## Current candidate: v0.12.120 - Operator Status Consolidation + Diagnostic Monitor De-duplication

Accepted protected baseline: **v0.12.119**. This is the final pre-AI core-operator hardening candidate. It consolidates routine workflow status in the right rail and app-health/support status in App Status while keeping Recent activity collapsed by default. Photo processing, framing, History/Reprint, Settings/Admin, persistence, layout, raster, print and printer-handoff behavior remain protected.

## Roadmap hierarchy

1. **Core operator freeze - v0.12.120 acceptance**
   - One-Click all six phases PASS.
   - Windows 100/125/150% scaling PASS with all five fixtures clean.
   - Freeze accepted core workflow after promotion.

2. **Advanced AI Phase - before Business Layer**
   - AI Photo Quality Inspector: blur, exposure, resolution, face/eye visibility, crop/readiness warnings.
   - Intelligent face/subject positioning and framing recommendations with operator override.
   - Advanced local background processing for hair edges, ears, glasses, shadows and difficult backgrounds while preserving the current fallback path.
   - Controlled photo correction: exposure, white balance, contrast, saturation and skin-tone/color normalization without identity-changing beauty effects.
   - Integrated **AI Prepare** flow: assess -> frame -> background -> correction -> readiness review.
   - AI confidence, Original/AI Result/Manual Correction/Reset, and operator approval for uncertain results.
   - Reference-image regression corpus, performance/privacy evidence, Windows/DPI gates, and real-photo UAT.

3. **AI Production Freeze**
   - Protect proven manual workflow as fallback.
   - Freeze accepted AI models/providers, thresholds, quality rules and evidence corpus.
   - Confirm local-first privacy behavior and failure recovery.

4. **Business Layer - only after AI freeze**
   - Customer/job management extensions.
   - Pricing/package commercial rules.
   - Cashier/payment/transaction recording.
   - Business reporting and exports.
   - Business backup/administration.

5. **v1.0 Release Candidate**
   - Whole-system regression and fresh-install validation.
   - Installer/deployment/recovery hardening.
   - Performance, security/privacy, documentation and final physical production testing.

## Protected roadmap rule

Do not mix Advanced AI and Business Layer changes into the same release. Every new phase clones the current accepted baseline and must pass its own evidence gate before the next phase begins.
