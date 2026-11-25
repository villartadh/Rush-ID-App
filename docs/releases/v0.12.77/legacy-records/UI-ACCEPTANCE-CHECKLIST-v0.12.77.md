# Rush ID Maker v0.12.77 - Windows Acceptance Checklist

**Candidate:** v0.12.77 - Backup Validation Path + Evidence Metadata + Settings UI Hotfix  
**Accepted rollback:** v0.12.75  
**Frozen UI/print reference:** v0.12.69

## A. Bootstrap / LDC
- [ ] `START-RUSH-ID-MAKER.bat` starts normally.
- [ ] Candidate shows v0.12.77 and accepted baseline v0.12.75.
- [ ] Protected source = PASS with 0 failures.
- [ ] Targeted Gate settles to `PENDING HUMAN` with SETUP / REGRESSION / UI_AUTOMATION / CLEANUP / REPORT all PASS.
- [ ] Generated `manifest.json` and `gate-report.json` identify baseline `0.12.75`.

## B. Backup creation and validation
- [ ] Open Settings & administration -> Backup & recovery and unlock Admin.
- [ ] Create a disposable backup. UI reports **Backup created and verified** and names the generated `Rush-ID-Maker-Backup-...` folder.
- [ ] Click **Validate backup** and validate the exact generated backup folder; UI reports **Backup valid**.
- [ ] Optional regression: selecting the parent folder that contains exactly one Rush ID Maker backup also resolves and validates that backup.
- [ ] Do not upload the actual backup folder because it may contain customer/photo data.

## C. Settings UI
- [ ] Collapsed **Backup & recovery** header shows the disclosure arrow, title and helper text with clean spacing and no overlap.
- [ ] Expanded state remains aligned and readable.
- [ ] Full summary row is clickable and keyboard focus remains visible.
- [ ] Check normal display and, where available, Windows 125% and 150% scaling; text wraps rather than collides.

## D. Regression smoke
- [ ] One-click LDC Launch / Focus remains working with no duplicate visible main window.
- [ ] Photo -> Review -> Frame & Package -> Print screens open normally.
- [ ] Settings/Admin/Privacy remain usable.

## Evidence to return
- LDC support ZIP and `.sha256.txt`.
- Short recording/screenshots of Create Backup -> Validate Backup and the corrected collapsed/expanded Backup & recovery header.
- Do not include the private backup itself.
