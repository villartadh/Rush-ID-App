# Rush ID Maker — Pilot Acceptance Checklist (v0.12.60)

Use this checklist on the actual Windows workstation and printer setup before calling a build pilot-ready. Automated tests support this checklist but do not replace the operator and physical-print checks.

## A. Clean installation and runtime

- [ ] Extract v0.12.60 to a fresh folder; do not reuse old `node_modules` or `.face-engine`.
- [ ] Run `tools/install-face-engine.ps1` and verify YuNet + MODNet checksum validation succeeds.
- [ ] Run `npm install`, `npm run check:runtime`, `npm run electron:install`, and `npm run pilot:preflight:full`.
- [ ] Confirm Node >=22.12.0, Electron 44.2.0, `sandboxed:true`, `contextIsolation:true`, and no legitimate PRELOAD / SECURITY / IPC_COMPUTE error.
- [ ] Run `npm test` successfully.

Evidence / notes: ________________________________________________

## B. Photo intake and customer/job persistence

- [ ] Native photo picker opens, accepts PNG/JPEG, decodes the image, and displays the preview.
- [ ] Customer name/mobile/reference can be entered without a Photo Vault write on every keystroke.
- [ ] Source photo is saved to the encrypted Photo Vault.
- [ ] Start New Job / reload does not corrupt the active-session diagnostic history.

Evidence / notes: ________________________________________________

## C. Face analysis and background processing

- [ ] YuNet detects a representative face/eyes and produces framing guides.
- [ ] Step 2 guide toggle works independently of Step 3 guide preference.
- [ ] Keep Original Background path works.
- [ ] MODNet background removal works on at least one representative photo; review hair/clothing edges.
- [ ] White and one custom replacement background render correctly.
- [ ] Manual matte Include/Exclude repair remains usable when needed.

Evidence / notes: ________________________________________________

## D. Photo Framing & Adjustments

- [ ] Step 3 viewport remains stable while using Fit, zoom, pan, rotate, Undo and Redo.
- [ ] Auto Frame reaches `PASS` on the accepted square-source regression when the source permits.
- [ ] Auto Frame remains deterministic after manual adjustment and repeated clicks.
- [ ] Guides toggle on/off correctly and remain excluded from the composed 4×6 preview/print raster.
- [ ] Test at least 2×2 and one non-square/custom template.

Evidence / notes: ________________________________________________

## E. Package/layout and print preview

- [ ] Six 2×2 photos produce one 4×6 sheet.
- [ ] Nine 2×2 photos produce two 4×6 sheets and both sheets can be navigated.
- [ ] A mixed/custom package produces the expected layout without impossible placements.
- [ ] Step 4 preview is populated, clean of face/framing overlays and per-photo annotation text.
- [ ] Preview reports 1800×1200 pixels at 300 DPI.
- [ ] Fine cut-edge outlines remain visible where configured.

Evidence / notes: ________________________________________________

## F. Physical print acceptance

- [ ] Select the established Epson L11050 / PrintFab workflow in the Windows print dialog.
- [ ] Use 4×6 media and Actual Size / 100%; do not use driver scaling-to-fit.
- [ ] Print the calibration page and one representative six-up 2×2 sheet.
- [ ] Measure the physical 2×2 output and confirm the accepted calibration/tolerance for the workstation.
- [ ] Print a multi-sheet job and confirm all expected sheets are submitted once.

Evidence / notes: ________________________________________________

## G. History, Reprint and privacy/admin recovery

- [ ] Completed job appears in History with expected customer/job metadata.
- [ ] History → Reprint restores source/processed assets and routes to Step 3 first.
- [ ] Step 4 cannot be bypassed until Reprint framing review completes.
- [ ] Reprint regenerates the expected package/sheet count and prints successfully.
- [ ] Admin unlock/lock works and protected controls are hidden when locked.
- [ ] Delete/retention action removes the selected history record and associated encrypted vault assets as designed.

Evidence / notes: ________________________________________________

## H. Diagnostic evidence and recovery readiness

- [ ] Diagnostic Monitor remains available throughout the test.
- [ ] Clear, Copy All, Save/Export and auto-scroll work.
- [ ] Export the acceptance-session diagnostic log and retain it with the release test record.
- [ ] No unresolved WARN/ERROR, PRELOAD, SECURITY or IPC_COMPUTE event remains unexplained.
- [ ] v0.12.59 remains available as the immediate rollback release until this checklist is signed off.
- [ ] Review `PILOT-RECOVERY-RUNBOOK.md` and confirm the operator knows the rollback procedure.

Evidence / notes: ________________________________________________

## Pilot decision

Build tested: __________________  Date: __________________

Workstation / printer: ___________________________________________

Operator: ______________________

- [ ] PASS — suitable for controlled pilot use on this validated workstation/printer setup.
- [ ] BLOCKED — issue must be resolved before pilot use.

Blocking issue / reference: ______________________________________
