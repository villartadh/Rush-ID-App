# Rush ID Maker v0.12.63 — UI Acceptance Checklist

Release focus: Step 2 state integrity and Frame & Package operator efficiency.

## A. Step 2 — background decision and primary action

1. Start a new job and continue to **Review**.
2. Select **Keep original background**.
3. Confirm the primary action reads **Analyze Photo** before analysis.
4. Press **Analyze Photo** and wait for local face analysis to finish.
5. Confirm **Keep original background** remains selected.
6. Confirm the primary action now reads **Analyze Again** — it must not say **Remove Background**.
7. Press **Analyze Again** once and confirm the original image remains active.
8. Select **Remove background**.
9. Confirm the primary action changes to **Remove Background**.
10. Process the cutout and confirm the primary action changes to **Reprocess Cutout**.
11. Switch back to **Keep original background** and confirm the original photo returns and the primary action reads **Analyze Again**.

## B. Step 3 — Frame & Package

1. Confirm progress navigation and the right rail identify Step 3 as **Frame & Package**.
2. Confirm the framing canvas remains wide and Auto Frame remains the primary framing action.
3. Confirm the **ID Quality** card shows a compact operator summary first.
4. Open **Technical details** and confirm detailed framing telemetry is still available.
5. Add one photo size and verify the package summary updates immediately.
6. Add a second, different size and verify the right rail reports **Mixed sizes** and shows a compact breakdown.
7. Verify the package summary never says an empty-state message while items are present.
8. Confirm package rows are compact and Remove works.
9. Confirm **Advanced layout** is collapsed by default in Rush mode and its spacing/rotation controls still work when opened.
10. Load and save a package preset and verify the package summary remains correct.

## C. Print / regression smoke test

1. Continue to Print and confirm the 4×6 preview is still 1800×1200 @ 300 DPI.
2. Submit one print job.
3. Use History → Reprint → Step 3 → Auto Frame → Step 4 → Print.
4. Export the Diagnostic Monitor log.
5. There must be no legitimate ERROR, WARN, IPC_COMPUTE, SECURITY, or preload failures.

## Acceptance

- [ ] Step 2 selected background mode and primary CTA always agree.
- [ ] Frame & Package wording is clear.
- [ ] Mixed package summary is accurate.
- [ ] Package controls require less scrolling than v0.12.62.
- [ ] ID Quality is easier to scan without losing technical detail.
- [ ] Normal print and Reprint remain working.
