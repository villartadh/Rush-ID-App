# Rush ID Maker v0.12.76 - Windows Acceptance Checklist

**Candidate:** v0.12.76 - Backup & Update Readiness: Safe Backup + Validation  
**Rollback:** v0.12.75

## A. Bootstrap/LDC
- [ ] `START-RUSH-ID-MAKER.bat` starts normally.
- [ ] Candidate shows v0.12.76 and accepted baseline v0.12.75.
- [ ] Protected source = PASS with 0 failures.
- [ ] Targeted Gate settles to `PENDING HUMAN` with SETUP/REGRESSION/UI_AUTOMATION/CLEANUP/REPORT all PASS.

## B. Backup creation
- [ ] Launch/focus Rush ID Maker with one click.
- [ ] Open Settings & administration -> Backup & recovery.
- [ ] Unlock Administrator access.
- [ ] Click **Create backup** and choose a disposable/operator-controlled folder.
- [ ] UI reports **Backup created and verified** with non-zero file count.
- [ ] Created folder contains `backup-manifest.json`, `renderer-state.json`, and `app-data/` when managed files exist.
- [ ] Do **not** upload the created backup folder; it may contain private customer/photo data.

## C. Backup validation
- [ ] Click **Validate backup** and select the newly created backup folder.
- [ ] UI reports **Backup valid**.
- [ ] Diagnostic Monitor records backup success without printing the operator-selected destination path.
- [ ] UI clearly states restore is disabled in v0.12.76.

## D. Regression smoke
- [ ] Photo -> Review -> Frame & Package -> Print screens open normally.
- [ ] Settings/Admin/Privacy remain usable.
- [ ] One-click LDC Launch / Focus still works and does not create duplicate visible main windows.

## Evidence to return
- LDC support ZIP + `.sha256.txt`.
- Short recording/screenshots of Backup & recovery create/validate result and main-app smoke.
- Do not include the actual private backup folder in evidence.
