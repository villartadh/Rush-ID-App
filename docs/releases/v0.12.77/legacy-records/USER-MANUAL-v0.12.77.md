# Rush ID Maker v0.12.77 - User Manual

## Start
Extract the source ZIP to a fresh folder and double-click `START-RUSH-ID-MAKER.bat`. Keep accepted v0.12.75 untouched as rollback.

## LDC
Confirm candidate v0.12.77, accepted baseline v0.12.75, protected source PASS and zero failures. Run Targeted Gate and wait for `PENDING HUMAN`.

## Backup & recovery
1. Launch Rush ID Maker and open **Settings & administration**.
2. Unlock Administrator access.
3. Expand **Backup & recovery**. The title and helper text should be clearly separated in both collapsed and expanded states.
4. Click **Create backup** and choose a disposable parent folder. The application creates a generated `Rush-ID-Maker-Backup-...` child folder and reports its name.
5. Click **Validate backup**. The native folder picker is suggested to the exact last-created backup folder. Select that generated folder and confirm **Backup valid**.
6. If the selected parent contains exactly one Rush ID Maker backup, v0.12.77 resolves it automatically. If multiple backups are present, select the specific generated backup folder.

## Privacy and safety
Backup folders may contain customer/job records and encrypted photo assets. Store them securely. Do not upload the private backup folder. Restore is not available in v0.12.77.

## Support evidence
Return to the LDC after the gate settles and use **Create Support Archive**. Share only the sanitized support ZIP and checksum plus requested screenshots/recording.
