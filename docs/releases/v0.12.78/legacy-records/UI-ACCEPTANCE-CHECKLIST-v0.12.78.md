# Rush ID Maker v0.12.78 — Windows Acceptance Checklist

## Automatic Test Gate
- [ ] LDC shows candidate v0.12.78 and accepted baseline v0.12.77.
- [ ] Automation driver shows Playwright 1.63.0 READY.
- [ ] One click on **Run One-Click Automatic Test** creates one session ID and begins the gate.
- [ ] Playwright Electron journey executes all mapped steps without operator clicks.
- [ ] LDC shows live step status and final UI_AUTOMATION result.
- [ ] Evidence folder contains `automation-report.json`, `automation/interactions.ndjson`, screenshots, Playwright trace, app-runtime evidence, gate reports, command logs and manifest.
- [ ] Automated app uses isolated test data; production customer/history/backup data is unchanged.
- [ ] Cleanup reports PASS and session sandbox userData is gone.

## Visual/privacy evidence
- [ ] Open evidence folder and inspect captured screenshots/trace for private pixels.
- [ ] **Create Support Archive** remains blocked until visuals are marked reviewed.
- [ ] Mark visuals reviewed only after inspection.
- [ ] Support ZIP then creates successfully and reports privacy/integrity PASS.
- [ ] No printable typed values, Admin PIN, clipboard contents, customer names/photos, tokens or secrets appear in interaction evidence.

## Regression smoke
- [ ] Normal **Launch / Focus Rush ID Maker** still works with one click.
- [ ] Normal Rush ID Maker Step 1 and Settings open normally.
- [ ] Native Windows dialogs and physical print remain correctly reported as pending human/device rather than automated PASS.
