# Rush ID Maker v0.12.80 - Release Notes

## Automated Print-to-PDF Regression Foundation

Based on accepted **v0.12.79**.

### Added
- Dedicated `PDF_PRINT` phase in the LDC Automatic Test Gate.
- Production calibration-raster reuse through `renderPrintTestPage()`.
- Production `PrintEngine` HTML reuse for the PDF proof.
- Electron `webContents.printToPDF()` proof generation using exact 6x4-inch page settings and CSS page-size preference.
- PDF evidence validation for PNG 1800x1200 source geometry, PDF header/EOF, one-page count, 432x288-point MediaBox, byte payload and SHA-256.
- Session evidence files under `automation/print-pdf/` and a dedicated LDC Print-to-PDF result display.

### Preserved
All 63 accepted v0.12.79 production `src/` files are unchanged. The physical Epson print path is not modified.

### Hardware boundary
Print-to-PDF is the normal automated print-pipeline regression layer. Physical Epson + USB-camera/camera-assisted verification remains a future higher-level hardware gate for device-sensitive changes. PDF PASS is never physical-output PASS.
