# v0.11.0 Automated Test Report

Date: 2026-09-23

## Result

**PASS — 59 automated contract/regression checks completed.**

The complete existing regression suite and the new printing tests completed without a test failure.

## New printing coverage

- Physical inch → micron conversion
- 4 × 6 paper definition
- 300/600 DPI profile handling
- Printer-required validation
- Image-required validation
- Copy-count validation
- X/Y scale calibration
- X/Y offset calibration
- Multi-page print document generation
- Copy expansion without double-copying at the Windows print layer
- Printer profile persistence
- Printer profile calibration persistence
- New Step 5 printer UI controls
- Printing IPC contract
- Print renderer contract

## Hardware boundary

The automated suite cannot certify physical output from a real printer. Final acceptance still requires a Windows machine with the target printer and 4 × 6 media.
