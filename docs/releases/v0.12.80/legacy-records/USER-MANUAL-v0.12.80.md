# Rush ID Maker v0.12.80 - User Manual

## Purpose
v0.12.80 adds automated Print-to-PDF verification to the accepted Rush ID Maker one-click Playwright/Electron test framework. Normal Rush ID Maker production behavior is unchanged from accepted v0.12.79.

## Start
Keep v0.12.79 intact as the accepted baseline and v0.12.77 as rollback. Extract the v0.12.80 source ZIP into a new folder and double-click `START-RUSH-ID-MAKER.bat`.

## LDC status
Confirm the LDC displays **Candidate v0.12.80**, **Accepted baseline v0.12.79**, protected source PASS, and Automation driver READY. The LDC should also show a **Print-to-PDF proof** result field.

## One-click Automatic Test
Click **Run One-Click Automatic Test** once. Do not manually operate the automated Rush ID Maker window while the journey runs. The normal Windows run executes SETUP, targeted regression, Playwright UI automation, the Print-to-PDF proof, cleanup and report generation under one evidence session ID.

## Print-to-PDF proof
The automatic journey uses Rush ID Maker's built-in 4x6 calibration raster. The expected raster is **1800x1200 pixels at 300 DPI**. The same production `PrintEngine` HTML path used for printing is rendered by Electron to a PDF.

The proof checks:
- source raster width 1800 px and height 1200 px;
- a valid PDF header and EOF marker;
- exactly one PDF page;
- a 6x4-inch page represented as **432x288 PDF points**;
- a non-empty PDF payload and SHA-256 evidence.

The session evidence folder contains:
- `automation/print-pdf/calibration-raster-1800x1200.png`;
- `automation/print-pdf/print-proof.html`;
- `automation/print-pdf/rush-id-maker-4x6-print-proof.pdf`;
- `automation/print-pdf/print-pdf-report.json`.

## What PDF PASS means
A `PDF_PRINT = PASS` result proves the automated software/rendering path produced the expected 4x6 PDF proof from the production calibration raster and print HTML.

It does **not** prove Epson paper feed, physical paper measurement, driver-specific scaling, mechanical alignment, ink condition or calibrated color accuracy. Physical Epson + USB-camera/camera-assisted verification is reserved for a future higher-level hardware gate when print/device-sensitive behavior changes.

## Privacy and evidence
The print proof uses only a synthetic calibration raster, not customer photos. Playwright screenshots/trace still require local pixel review before support-archive inclusion. Printable keys, typed values, Admin PINs, clipboard contents, customer data, credentials and secrets are not stored as interaction values.

## Support archive
After the gate settles, open the evidence folder, review captured visuals, click **Mark visuals reviewed**, then **Create Support Archive**. Upload only the sanitized support ZIP and its checksum when requested.

## Rollback
If v0.12.80 fails acceptance, preserve its evidence and return to accepted v0.12.79. Use v0.12.77 as the separately retained prior rollback if needed.
