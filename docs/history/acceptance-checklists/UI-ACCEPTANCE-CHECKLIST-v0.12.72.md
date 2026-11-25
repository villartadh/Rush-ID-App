# Rush ID Maker v0.12.72 — Windows Acceptance Checklist

## Goal
Confirm the privacy/admin service-boundary release integrates cleanly on Windows without repeating already accepted UI-freeze or physical-print tests.

## UAT-072-01 — One-click candidate startup
1. Keep accepted v0.12.71 intact as rollback.
2. Extract v0.12.72 to a separate folder.
3. Double-click `START-RUSH-ID-MAKER.bat`.

Expected:
- LDC opens and requests the main app to open once,
- bootstrap/preflight does not report a protected-source failure,
- candidate is v0.12.72,
- accepted engineering baseline is v0.12.71.

## UAT-072-02 — Scoped production protection
Expected LDC protection summary:
- status **PASS**,
- **53 unchanged baseline files**,
- **3 authorized scoped changes**,
- **0 failures**.

Any unauthorized `src/` mutation is a release blocker.

## UAT-072-03 — Targeted Gate
Click **Run Targeted Gate** and do not cancel it.

Expected:
- session fields populate immediately,
- v0.12.69 frozen-contract regression PASS,
- v0.12.70 LDC historical regression PASS,
- v0.12.71 Windows runner/launcher regressions PASS,
- v0.12.72 privacy operations PASS,
- v0.12.72 privacy/admin boundary PASS,
- v0.12.72 scoped production protection PASS,
- v0.12.72 LDC UI contract PASS,
- CLEANUP PASS,
- REPORT PASS,
- overall settles to **PENDING HUMAN**.

## UAT-072-04 — Main-app production smoke
After the gate settles, click **Launch Rush ID Maker** if it is not already open.

Expected:
- app opens normally,
- Photo → Review → Frame & Package → Print steps are visible and responsive,
- no new error appears in Diagnostic Monitor.

A physical print is not required unless you observe a print/layout regression.

## UAT-072-05 — Settings privacy/admin smoke
Open **Settings & administration**.

Expected:
- Administrator access section loads normally,
- Privacy & data management expands normally,
- current retention policy loads,
- existing Admin unlock/status behavior remains usable,
- no runtime error appears in Diagnostic Monitor.

Do **not** delete real customer data for this acceptance test. If you already have a disposable test job and wish to exercise Export, export that disposable record only; this is optional because export/delete failure paths are covered by automated tests.

## UAT-072-06 — Evidence archive
Return to LDC and click **Create Support Archive**.

Expected:
- support ZIP and SHA-256 sidecar are created,
- session remains `PENDING HUMAN`,
- evidence folder contains manifest, interactions, gate report and command logs.

## Report back
Send the v0.12.72 support ZIP + `.sha256.txt` and screenshots/recording showing UAT-072-02, UAT-072-03 and UAT-072-05. No repeat of 125%/150% scaling, CHECK/Escape/override, or physical printing is required unless a regression is observed.
