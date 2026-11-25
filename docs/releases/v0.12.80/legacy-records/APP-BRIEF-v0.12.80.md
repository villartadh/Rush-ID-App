# Rush ID Maker v0.12.80 - App Brief

## Release
**Automated Print-to-PDF Regression Foundation**

Accepted baseline: **v0.12.79**. Proven rollback: **v0.12.77**. Frozen UI/physical-print behavior reference: **v0.12.69**.

## Objective
Extend the accepted one-click Playwright/Electron E2E framework with a paperless automated print-pipeline proof. The LDC must use the production 4x6 calibration raster and PrintEngine HTML, generate a PDF through Electron `webContents.printToPDF`, and verify exact 6x4 page geometry without changing production photo/framing/layout/printing source.

## Protected behavior
All 63 accepted v0.12.79 production `src/` files are protected byte-for-byte. Photo processing, framing, Auto Frame, package layout, physical printer submission, History/Reprint, Admin/privacy and Backup behavior are out of scope.

## Acceptance
On the Windows reference machine, the one-click Automatic Test Gate must pass the mapped Playwright journey and the dedicated `PDF_PRINT` phase. Evidence must include the synthetic 1800x1200 calibration raster, generated PDF, and print-PDF report proving one 6x4-inch page (432x288 pt). A PDF PASS must remain explicitly separate from physical Epson output.
