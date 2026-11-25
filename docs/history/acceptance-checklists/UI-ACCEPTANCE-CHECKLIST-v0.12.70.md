# Rush ID Maker v0.12.70 — Windows LDC Acceptance Checklist

## Goal
Validate the new **Rush ID Maker Local Development Control (LDC)** on the Windows reference machine without retesting every already accepted v0.12.69 production workflow.

## Before testing
1. Keep the accepted v0.12.69 folder unchanged as rollback.
2. Extract v0.12.70 to a new folder.
3. Install prerequisites using `FRESH-INSTALL-GUIDE.md`.
4. Start LDC with `npm run ldc`.
5. Screen-record the test and save the resulting LDC evidence session.

## UAT-LDC-01 — Startup and protected baseline
- LDC window opens without a command window becoming the main user interface.
- Header shows `v0.12.70 — Local Development Control (LDC) Foundation`.
- Accepted baseline shows v0.12.69.
- Protected production `src` shows **PASS** and zero failures.
- G0–G7 table is readable without clipped controls.

Expected: **PASS**.

## UAT-LDC-02 — Keyboard/responsive UI
- Tab through all LDC buttons; visible focus indicator follows keyboard focus.
- Resize the LDC around 1280-wide and below 1100-wide.
- Panels stack without overlap; monitor remains usable; no action button becomes inaccessible.

Expected: **PASS**.

## UAT-LDC-03 — Targeted Automatic Test Gate
1. Click **Run Targeted Gate**.
2. Confirm monitor shows the protected v0.12.69 regression and v0.12.70 LDC tests.
3. Wait for the gate to settle.

Expected:
- SETUP = PASS
- REGRESSION = PASS
- UI_AUTOMATION = PASS
- CLEANUP = PASS
- Overall = **PENDING HUMAN**, not PASS, because this Windows UAT is the human cell.
- Evidence path and session ID appear.

## UAT-LDC-04 — Evidence and cleanup
- Click **Open evidence folder**.
- Verify `manifest.json`, `interactions.ndjson`, `gate-report.json`, `gate-report.md`, and `commands/` exist.
- Confirm no customer photo is copied there by the LDC.
- Confirm there is no remaining session `temp/` directory after the gate finishes.

Expected: **PASS**.

## UAT-LDC-05 — Support archive
1. Click **Create Support Archive**.
2. Confirm a support ZIP and `.sha256.txt` are created under `.ldc/support/`.
3. Open the ZIP and verify it contains the settled session text evidence plus `support-archive-manifest.json`.

Expected: **PASS**. Do not manually add private screenshots/videos before sending the archive unless reviewed.

## UAT-LDC-06 — Launch accepted application from LDC
- Click **Launch Rush ID Maker**.
- Rush ID Maker v0.12.70 opens normally.
- Perform a short smoke: load a non-private test photo, reach Step 3, then close without printing.

Expected: app behavior remains consistent with accepted v0.12.69. Any production workflow regression = **FAIL / block promotion**.

## Report back
Send:
- screen recording,
- latest LDC session folder or support ZIP,
- simple result: `UAT-LDC-01..06 PASS/FAIL`.

Do not repeat 125%/150% scale or CHECK confirmation acceptance unless the protected-source check fails or a visible production regression is observed; those v0.12.69 cells are inherited through an unchanged production `src/` contract.
