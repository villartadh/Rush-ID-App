# Rush ID Maker LDC - v0.12.80

Candidate: **v0.12.80 - Automated Print-to-PDF Regression Foundation**  
Accepted baseline: **v0.12.79**  
Rollback: **v0.12.77**  
Frozen UI/physical-print behavior reference: **v0.12.69**

The primary **Run One-Click Automatic Test** action retains the accepted Playwright/Electron isolated-session workflow and adds a dedicated `PDF_PRINT` phase. The runner calls the production renderer calibration-raster generator, feeds that raster through the production `PrintEngine` HTML path, uses Electron `webContents.printToPDF`, and validates one exact 6x4-inch PDF page. Evidence is stored in `automation/print-pdf/` under the same session ID.

The PDF proof is a software/rendering print-pipeline test. Physical Epson paper feed, driver-specific scaling, mechanical alignment, ink/color and measured physical output remain outside this gate. Future USB-camera/camera-assisted Epson verification is a higher-level hardware gate only.
