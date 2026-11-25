# Test Report - Rush ID Maker v0.12.80

**Release:** Automated Print-to-PDF Regression Foundation  
**Accepted baseline:** v0.12.79  
**Rollback:** v0.12.77  
**Frozen UI/physical-print reference:** v0.12.69

## Engineering results
- Focused v0.12.80 PDF/Playwright/LDC/source-protection/packaging contracts: **PASS**.
- Pilot/LDC preflight: **PASS**, 0 required failures; local face models/Electron/Playwright installation are advisories on the non-Windows packaging host.
- Complete historical regression through v0.12.80: **PASS**.
- Protected production source: **PASS** - all 63 accepted v0.12.79 `src/` files unchanged; 0 authorized production changes; 0 failures.
- Current source manifest before distribution packaging: **558 files / 0 mismatches**.

## Integrated LDC gates
- Targeted engineering gate: `LDC-20260928092910-B43940` - **PENDING HUMAN**; setup/regression/UI-contract/cleanup/report pass, live `PDF_PRINT` pending because the targeted gate does not launch the native journey.
- Full engineering gate: `LDC-20260928092917-B384C8` - **PENDING HUMAN**; SETUP, REGRESSION, FULL_REGRESSION, CLEANUP and REPORT **PASS**; `UI_AUTOMATION` and `PDF_PRINT` are **NOT APPLICABLE** on the non-Windows engineering host.
- Engineering support archive: `rush-id-maker-v0.12.80-support-LDC-20260928092917-B384C8.zip`.
- Engineering support SHA-256: `138f2348f97c9bb2580321fa31b3236c9c107ad04bc7f0327f791bc7d6f7b70b`.

## Print-to-PDF contract
The Windows one-click journey uses the production 1800x1200 synthetic calibration raster and unchanged PrintEngine HTML, generates one PDF page through Electron `webContents.printToPDF`, and validates a 432x288-point MediaBox (6x4 inches). The validator also checks PDF header/EOF, page count, payload and SHA-256. Negative automated cases verify rejection of wrong raster dimensions and wrong PDF page dimensions.

`PDF_PRINT = PASS` is software print-pipeline evidence only. Physical Epson/USB-camera status remains a separate future higher-level hardware gate and is never inferred from PDF success.

## Remaining acceptance
Run **Run One-Click Automatic Test** on the Windows reference machine. Required new evidence is `UI_AUTOMATION = PASS` and `PDF_PRINT = PASS`, followed by operator review of captured visual evidence and creation of the sanitized support archive. No repeated physical print, backup, or full OS-scaling test is required because accepted production `src/` is unchanged.
