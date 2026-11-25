# Rush ID Maker v0.12.73 - User/Test Manual

## Purpose
This candidate fixes the LDC false-positive `Rush ID Maker already running` behavior while retaining the v0.12.72 privacy/admin hardening.

## First run
1. Extract the v0.12.73 source ZIP into a fresh folder.
2. Do not overwrite v0.12.71 or v0.12.72.
3. Double-click `START-RUSH-ID-MAKER.bat`.
4. Allow first-run setup to install missing dependencies/models when required.
5. The LDC opens and requests Rush ID Maker startup.

## Controlled acceptance
1. Confirm the LDC identifies candidate v0.12.73 and protected source PASS.
2. Close Rush ID Maker if it is visible; leave the LDC open.
3. Run Targeted Gate and wait for `PENDING HUMAN` with all automated phases PASS.
4. Click `Launch / Focus Rush ID Maker`. A visible Rush ID Maker window must appear.
5. Leave that window open and click `Launch / Focus Rush ID Maker` again. The existing window must be brought forward; no duplicate visible main window should be created.
6. Close Rush ID Maker completely.
7. Click `Launch / Focus Rush ID Maker` again. A fresh visible window must open.
8. Open Settings & administration, Administrator access, and Privacy & data management. Do not delete real customer data.
9. Return to the LDC and create the Support Archive.
10. Send the support ZIP, its SHA-256 file, and a short recording/screenshots.

## Expected evidence
- Targeted Gate: SETUP PASS, REGRESSION PASS, UI_AUTOMATION PASS, CLEANUP PASS, REPORT PASS, overall PENDING HUMAN.
- LDC monitor says `launch/focus requested`, not `already running`.
- Rush ID Maker opens/focuses/reopens as described.
- Support archive creation succeeds.

## Recovery
If v0.12.73 fails, close it and return to accepted v0.12.71. Preserve the failing candidate and evidence for diagnosis. Do not modify the accepted baseline in place.
