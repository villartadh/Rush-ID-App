# Rush ID Maker v0.12.81 - Windows Acceptance Checklist

## One-click gate
- [ ] LDC shows candidate **v0.12.81**, accepted baseline **v0.12.80**, Protected source **PASS**, Automation driver **READY**.
- [ ] Click **Run One-Click Automatic Test** once and do not operate the automated app while it runs.
- [ ] `SETUP`, `REGRESSION`, `UI_AUTOMATION`, `PDF_PRINT`, `CLEANUP`, and `REPORT` pass.
- [ ] The mapped journey confirms the exact v0.12.81 release title and no stale release wording.
- [ ] App Status expands and shows **Current status**, **What is happening**, and **What you should do**.
- [ ] Normal App Status does not expose `Open log folder`, `Auto-scroll`, `Copy All`, `Save / Export Log`, or other raw-console UI.
- [ ] `PDF_PRINT` still proves one 6×4-inch PDF page from the synthetic calibration raster.

## Visual/privacy review
- [ ] Open the evidence folder and review screenshots/trace for private pixels.
- [ ] Click **Mark visuals reviewed**.
- [ ] Confirm the reconciled gate report no longer asks for the completed Windows run or visual review.

## OS scaling - changed visible UI
- [ ] At Windows **100%**, App Status expanded and collapsed is readable, unclipped and usable.
- [ ] At Windows **125%**, App Status expanded and collapsed is readable, unclipped and usable.
- [ ] At Windows **150%**, App Status expanded and collapsed is readable, unclipped and usable.

## Support archive
- [ ] Create the support archive only after the gate settles and visual review is approved.
- [ ] Support archive manifest/gate/session status agree and integrity/privacy checks pass.
- [ ] Physical Epson + USB-camera testing remains **DEFERRED**; it is not required for this release.
