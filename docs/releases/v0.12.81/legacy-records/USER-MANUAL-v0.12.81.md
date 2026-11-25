# Rush ID Maker v0.12.81 - User Manual

## Purpose
v0.12.81 makes Rush ID Maker's everyday diagnostic area easier for operators to understand. The application still captures detailed sanitized technical evidence in the background, but ordinary operation uses a concise **App Status** panel.

## Start
Keep accepted v0.12.80 intact. Extract v0.12.81 to a new folder and double-click `START-RUSH-ID-MAKER.bat`. The LDC should show Candidate v0.12.81, Accepted baseline v0.12.80, Protected source PASS and Automation driver READY.

## App Status
The status panel begins collapsed so it does not reduce the working area. Capture continues while collapsed. Click **Show status** when you need an explanation.

The expanded panel has three primary answers:
- **Current status** - the result or state that matters now.
- **What is happening** - a short, plain-language explanation.
- **What you should do** - the recommended next operator action.

Recent activity shows only useful operator-facing updates. Routine debug/IPC/process/telemetry detail is intentionally hidden.

### Clear status
**Clear status** removes the visible operator activity from the panel. It does **not** erase the full technical evidence retained for support/report archiving.

### Copy summary
**Copy summary** places a plain-language status summary on the clipboard. It excludes raw stack traces, IPC details, hashes, process IDs and other low-level diagnostic material.

### Save summary
**Save summary** writes the same plain-language summary to a text file chosen by the operator. The default filename includes the current Rush ID Maker version.

## Technical evidence and support reports
Full sanitized technical events continue to be recorded in the background for diagnosis. The normal operator panel is not the place to inspect those details. When support evidence is needed, use the LDC evidence/session and **Create Support Archive** workflow. The archive applies integrity and privacy checks and remains an operator-controlled local artifact.

Do not share customer photos, backups, credentials, Admin PINs or unreviewed visual evidence. Screenshots/trace require pixel review before support-archive inclusion.

## One-click Automatic Test
Click **Run One-Click Automatic Test** in the LDC. The Windows run checks the app UI, the simplified App Status contract, and the accepted Print-to-PDF proof. Do not manually interact with the automated app window while the journey is running.

After the run, review visuals and click **Mark visuals reviewed**. The report should remove completed Windows/visual instructions and retain only genuinely pending required checks.

## v0.12.81 scaling check
Because the visible status panel changed, verify expanded and collapsed App Status at Windows 100%, 125% and 150% scaling. This is a real OS/DPR check; Playwright viewport resizing does not replace it.

## Print validation boundary
Print-to-PDF remains the routine automated software print regression. Physical Epson + USB-camera/camera-assisted verification remains a future higher-level hardware gate and is not required for this release.

## Rollback
If v0.12.81 fails acceptance, preserve its evidence and return to accepted v0.12.80. v0.12.79 remains the separately retained prior rollback.
