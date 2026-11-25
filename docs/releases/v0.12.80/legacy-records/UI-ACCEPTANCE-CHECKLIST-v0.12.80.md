# Rush ID Maker v0.12.80 - Windows Acceptance Checklist

- [ ] LDC shows candidate **v0.12.80**, accepted baseline **v0.12.79**, protected source **PASS**, automation driver **READY**.
- [ ] Run **Run One-Click Automatic Test** once.
- [ ] `SETUP`, `REGRESSION`, `UI_AUTOMATION`, `PDF_PRINT`, `CLEANUP`, and `REPORT` pass; overall may remain `PENDING HUMAN` until evidence review.
- [ ] Playwright journey passes all mapped steps, including `AUTO-PDF-001`.
- [ ] LDC **Print-to-PDF proof** reads PASS and reports one page.
- [ ] `automation/print-pdf/` contains `calibration-raster-1800x1200.png`, `print-proof.html`, `rush-id-maker-4x6-print-proof.pdf`, and `print-pdf-report.json`.
- [ ] `print-pdf-report.json` reports raster 1800x1200, page count 1, and a 432x288-point MediaBox.
- [ ] Physical printer status remains `PENDING_HIGHER_LEVEL_HARDWARE_GATE`; no claim is made that the Epson physically printed.
- [ ] Review visual evidence locally, mark visuals reviewed, then create and send the sanitized support ZIP + checksum.
