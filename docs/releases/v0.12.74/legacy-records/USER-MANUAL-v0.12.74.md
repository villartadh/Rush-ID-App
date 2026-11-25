# Rush ID Maker v0.12.74 - User Manual

## Audience
Rush ID Maker operator/developer testing the housekeeping candidate on Windows 11.

## Start
1. Keep v0.12.73 untouched as rollback.
2. Extract v0.12.74 to a fresh folder.
3. Double-click `START-RUSH-ID-MAKER.bat`.
4. Wait for first-run dependency/model setup if required.

## LDC acceptance
1. Confirm candidate v0.12.74, accepted baseline v0.12.73, protected source PASS, and zero failures.
2. Run **Targeted Gate**; wait for SETUP, REGRESSION, UI_AUTOMATION, CLEANUP and REPORT to pass and overall status `PENDING HUMAN`.
3. With Rush ID Maker closed, click **Launch / Focus Rush ID Maker once**. The main app must appear without a second click.
4. With the app open, return to the LDC and click once again. The existing app should focus; there should be no duplicate visible main window.
5. Close the app and single-click again; it should reopen.
6. Open the normal workflow and Settings & administration. Physical printing is not required unless a regression is observed.
7. Create the Support Archive and provide the ZIP, checksum, and short recording.

## Recovery
If launch fails, return to the LDC and inspect the Gate Monitor/bootstrap log. Keep v0.12.73 available for rollback. Do not copy node_modules or .face-engine from an unverified candidate into the accepted baseline.
