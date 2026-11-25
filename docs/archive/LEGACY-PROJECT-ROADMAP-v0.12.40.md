## v0.12.36 checkpoint — Step 2 Photo Preview + Background Removal Interaction

- 4-step workflow remains: Photo → Review → Package → Print.
- Step 2 now contains only Photo preview & cutout; duplicate Current ID Output Preview removed.
- Zoom recenters the photo; left-mouse drag panning is available through the Pan tool.
- Background removal remains non-destructive with Include/Exclude matte correction and replacement backgrounds.
- Full automated regression suite passes.
- Fresh physical 4×6 print validation remains required.

## v0.12.35 — Continuous Log Across Start New Job

The diagnostic console now restores the current application-session log after the Start New Job renderer reload, so the session log remains continuous until the application closes or the operator explicitly clears it.

## v0.12.35 checkpoint

Diagnostic logging now persists across **Start New Job** renderer reloads for the lifetime of the application session. The main-process session log remains append-only until manually cleared.

# v0.12.29 — Custom Template Persistence Fix

- Fixed custom template save/read round-trip so saved templates remain available and selectable.
- Added regression test for persisted canonical template data.

# Rush ID Maker — Project Roadmap
- **v0.12.25 reprint fidelity:** Reprint now restores source and processed encrypted photo assets independently, preserving the original source for further editing and the processed result for faithful review.
- **v0.12.23 print orientation fix:** Removed the redundant Electron `landscape` flag when a custom 6 × 4 inch page size is supplied. The physical 4 × 6 page dimensions remain the orientation source of truth; the operator reports that printing is working well enough to proceed.
- **v0.12.24 package presets:** Added locally stored reusable mixed-package presets for repeated studio workflows; printing is treated as accepted for the current functional-core phase.

## Priority

Finish and validate the working app before starting business planning or implementing commercial features.

## Current status
- **v0.12.26 → v0.12.27 update:** ID templates are now a validated, data-driven registry with category/orientation/unit metadata and grouped Step 2 selection. Custom sizing remains available.

- **Core workflow:** Photo import, ID size/orientation, local face and background processing, framing, package layout, 4×6 preview, customer/job history, privacy controls and admin functions are implemented.
- **Operator UI:** v0.12.0 introduced Rush, Standard and Advanced modes, optional customer details, simpler print defaults and a Settings area. v0.12.2 moves photo framing/adjustment controls to Step 2 and makes automatic processing optional in Step 3. v0.12.3 adds a Step 4 Borderless layout / Manual spacing toggle. v0.12.4 adds Keep original background / Remove background choices in Step 3. v0.12.5 adds fine cut guides to the preview and printed sheet.
- **Printing:** The user reports successful printing through PrintFab. The current app keeps the Print step simple with Print Test Page and Print 4×6; the Windows dialog handles printer and driver options.
- **Recent fixes:** Package cards show entered dimensions, and the multi-sheet print readiness issue was addressed. v0.12.2 allows an original photo to proceed without automatic processing.
- **v0.12.10 update:** Local MODNet inference now selects a bounded detail tier from available RAM and CPU cores (768–1536 px), using ONNX CPU execution. The right-side Operator Updates panel groups workflow notices, AI progress, and print readiness/results. Both changes need operator review.
- **v0.12.11 update:** Step 3 lets the operator choose the recommended MODNet AI cutout or explicitly try the classical GrabCut fallback. Automatic fallback remains active if MODNet is unavailable. The method is saved in the job snapshot. The operator has confirmed review of the fallback and replacement-background presets. P3M-Net remains a research candidate to evaluate before a default change.
- **v0.12.12 update:** Step 3 adds Off, Gentle, and Strong edge halo cleanup. It estimates original background color from nearby background pixels, corrects soft foreground edge colors, then composites against the chosen replacement color. The strength is saved in job snapshots. The operator confirms broader cutout review on similar-color shirts and backgrounds; this remains a heuristic and cannot guarantee halo removal.
- **v0.12.13 update:** Step 3 adds face-anchored protection for a narrow center neck/chest region. It is intended to reduce holes when clothing and background colors are similar, and can be disabled if the face guide or portrait geometry is wrong. The operator confirms review on similar-color clothing/backgrounds; outer shoulder edges still rely on the matting engine.
- **v0.12.14 update:** After the operator preview still showed shirt pixels removed, widened the inset neck/chest protection region while leaving the outer silhouette to the matting model. The operator’s broader review on similar-color shirts/backgrounds is confirmed.
- **v0.12.15 update:** Step 3 has a local matte touch-up brush. Include/Exclude repairs, brush size, undo, reset, and saved strokes are available. The operator confirms brush alignment on clothing and hair edges.
- **v0.12.16 update:** Step 3 uses a compact viewport-aware layout and places Realtime ID Preview beside Manual cutout touch-up in one workspace. After a cutout exists, replacement-color choices update the cutout/ID/sheet previews immediately without rerunning the AI. Auto-process remains optional. Review fit and dynamic color switching on the operator's display.
- **v0.12.17–0.12.22 review workspace:** Step 3 now uses one full-photo canvas with Include/Exclude brush strokes that process on release, plus Fit/zoom controls and a live brush outline. The operator confirms the image remains visible after background removal and that zoom and brush alignment work on clothing and hair edges.
- **AI cutout review checkpoint — confirmed:** The operator confirms broader review on similar-color shirts/backgrounds and checks of the fallback and replacement-background presets. This checkpoint is complete; P3M-Net evaluation is the next AI work item.
- **Architecture:** v0.11.2 established an OOP foundation. v0.12.6 made the layout service substantive: the renderer calls it through preload, and it validates layout inputs before invoking the deterministic packer. v0.12.7 makes photo processing substantive: PhotoProcessingService owns image-size and background-option validation, with main-process IPC handlers delegating to it. v0.12.8 raises local MODNet inference detail from 512 to 768 pixels on the short side while preserving original output dimensions and bounding extreme aspect ratios; operator visual review is pending. v0.12.9 makes customer-history and photo-vault services substantive, and routes retention through a full-history maintenance listing. Privacy and admin service migration remain.
- **Validation:** Calibration measurements and app stabilization checks are confirmed, including cut guides on a physical 4×6 print. The operator confirms the v0.12.21 regression-test alignment, v0.12.22 print preview/status workspace, preview, zoom, and brush alignment, broader similar-color cutout review, fallback, and replacement-background preset checks.

## Work order

### 1. Finish app stabilization — complete

The operator confirms the stabilization checks are complete. The v0.12.5 workflow has photo framing/adjustments in Step 2; optional processing and background choice in Step 3; Borderless layout or Manual spacing and fine photo cut guides in Step 4; and the simplified Windows print dialog in Step 5. Calibration measurements and physical cut-guide output were confirmed by the user.

- [x] Install and launch the current build in a clean folder.
- [x] Confirm Step 2 framing/adjustments remain accessible in Rush mode and affect the preview as expected.
- [x] Confirm an unprocessed original photo can continue into Package; also verify the local auto-process route with both background choices.
- [x] Confirm Borderless layout uses zero app margin/gap and Manual spacing reveals the controls while retaining manual values.
- [x] Confirm a multi-sheet job enables Print 4×6 and opens the Windows print dialog; retain the working PrintFab setup.
- [x] Confirm calibration measurements and a representative end-to-end job through history and reprint, as reported by the user.

### 2. Complete the working product foundation — active

1. Resolve issues found during local and physical printer validation.
2. Continue OOP migration one workflow at a time, preserving behavior. Layout service validation is implemented in v0.12.6 and photo-processing service validation in v0.12.7; history/photo-vault service validation and maintenance listing are implemented in v0.12.9. v0.12.10 adds hardware-adaptive matting and side-panel notices; v0.12.11 adds explicit engine fallback selection; v0.12.12 adds adjustable edge color decontamination; v0.12.13–0.12.14 add face-anchored clothing protection; v0.12.15 adds manual matte repair; v0.12.16 adds viewport fit and live background color changes; v0.12.17–0.12.21 establish the single-canvas workflow, fix preview visibility, and add zoom/brush affordances. The operator has confirmed the broader similar-color cutout review and fallback/background-preset checks. Next, evaluate P3M-Net on representative, consented or public portrait samples before deciding on a new default. Then continue privacy/admin migration and Electron security work.
3. Strengthen Electron security boundaries, including sandbox/CSP evaluation and IPC caller checks.
4. Make integration and regression checks repeatable; document supported printer/media behavior and installation/update steps.
5. Define a release acceptance checklist and call the app ready for pilot only after the core workflow is stable on the target Windows/printer setup.

### 3. Business workstream — deferred until app readiness

After the working-app acceptance checkpoint, validate target buyers and their needs, offer/pricing, support and distribution costs, onboarding channels, and any pilot-driven licensing/reporting/backup requirements.

## Scope reminders

- Keep the current modular Electron direction; avoid a rewrite while stabilizing the existing workflow.
- Keep 4×6 as the production target until physical output is validated. Add other paper sizes after that checkpoint.
- Reports, backup, licensing, printer queues and broader platform support are later roadmap items; prioritize them from pilot evidence.

## Source context

This roadmap combines the milestones in the shared **“RUSH ID APP DEVELOPEMENT”** conversation with the v0.12.0 operator-workflow work, package/print-readiness fixes, simplified PrintFab dialog flow, v0.12.2 optional-processing changes, v0.12.3 spacing controls, v0.12.4 background choice, v0.12.5 cut guides, v0.12.6 layout-service validation, v0.12.7 photo-processing validation, v0.12.8 higher-detail background matting, v0.12.9 history/photo-vault services, v0.12.10 hardware-adaptive matting and side updates, v0.12.11 explicit background fallback selection, v0.12.12 adjustable edge halo cleanup, v0.12.13–v0.12.14 subject protection based on operator previews, v0.12.15 local manual matte repair, v0.12.16 viewport fit and dynamic replacement colors, v0.12.17 single-canvas retouching with reprocessing on brush release, v0.12.18 preview visibility fix after workspace resize, v0.12.19 retouch cursor and zoom controls, and v0.12.20 the desktop preview-height correction. Business planning remains deferred until the working-app acceptance checkpoint.


## v0.12.27 — Custom ID Template Builder
- Added user-created ID templates with physical dimensions and local persistence.
- Next focus: layout-engine stress/validation and failure recovery.


## v0.12.28
Custom ID template creation selection bug fixed and regression-tested from operator video evidence.


## v0.12.30 — Custom Template Flow
- Fixed custom-template create/edit semantics, duplicate-name protection, progressive ID preview, and Step 2 → Step 3 template visibility.


## v0.12.32
Custom-template state-flow hardening: create/edit separation, live draft synchronization, Step 2 → Step 3 synchronization, package propagation, and snapshot retention. Full regression suite passes; operator UI validation required before the next layout milestone.


## v0.12.34 Workflow checkpoint

- [x] Step 2 Review now has a Current ID Output Preview
- [x] Step 2 and Step 3 use a shared template/orientation preview model
- [x] Template changes refresh both preview surfaces
- [x] Auto/Portrait/Landscape changes refresh both preview surfaces
- [x] Returning to Review resynchronizes the Step 2 preview from Package state
- [x] v0.12.34 regression contract added

## v0.12.33 Workflow checkpoint

- [x] Built-in/saved template selection no longer falls back to a stale custom draft
- [x] Selecting a template does not navigate the operator back to Review
- [x] Re-entering Package resynchronizes template and orientation preview state
- [x] Auto/Portrait/Landscape changes refresh the Realtime Orientation Preview immediately
- [x] v0.12.33 regression contract added

## v0.12.32 Workflow checkpoint

- [x] Four-step operator workflow: Photo → Review → Package → Print
- [x] Custom ID template management located in Package
- [x] Package is authoritative for template + dimensions + orientation + quantity + layout
- [x] Continuous diagnostic session logging while application remains open
- [x] Full regression suite passes
- [ ] Physical 4×6 regression test on the v0.12.32 UI
