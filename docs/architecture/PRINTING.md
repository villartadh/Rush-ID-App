# Rush ID Maker v0.11.1 — Printing

## Primary printer target

The current hardware target is **Epson L11050**.

The Epson published specification lists support for 4 × 6, 5 × 7, 8 × 10, A4, A3 and A3+ media, with a maximum paper size of 329 × 482 mm in the referenced specification. Epson's brochure also lists 4 × 6 photo printing in border and borderless modes.

Rush ID Maker v0.11.1 deliberately validates the 4 × 6 workflow first. Larger paper sizes are represented in `src/printing/printer-target.js` for future layout-engine expansion but are not yet active production choices.

## Windows printer discovery

The main process uses Electron's current `webContents.getPrintersAsync()` API. The renderer receives the Windows printer name, display name, status and whether it matches the L11050 target. Electron's `webContents.print()` is then given the selected system printer name.

## Physical 4 × 6 definition

- Width: 6 inches
- Height: 4 inches
- 300 DPI raster: 1800 × 1200 pixels
- 600 DPI raster: 3600 × 2400 pixels
- Width in microns: 152400
- Height in microns: 101600

## Calibration

The profile supports:

- X scale: 95–105%
- Y scale: 95–105%
- X offset: −1.00 to +1.00 inch
- Y offset: −1.00 to +1.00 inch

Calibration changes physical placement/scale of the rendered print page. It does not change the stored ID-photo dimensions.

## Test procedure

1. Select the L11050.
2. Use 4 × 6 paper.
3. Print the calibration page.
4. Measure the outer page and one-inch grid.
5. Measure the blue 2 × 2 reference square.
6. Record X/Y error before changing calibration.
7. Apply only the measured correction.
8. Repeat the test.
9. Print an actual ID package and measure the ID itself.

Do not assume that the application's borderless checkbox can override a Windows driver or printer limitation. It is a stored preference; the actual borderless result is determined by the installed printer driver and hardware.
