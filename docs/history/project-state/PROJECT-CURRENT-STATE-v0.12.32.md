# Rush ID Maker v0.12.32 — Current State

## Workflow

The operator workflow is now four steps:

1. Photo
2. Review
3. Package
4. Print

ID Setup no longer exists as a separate step. Photo framing and processing controls are in Review. ID template selection and custom-template management are in Package.

## Template state

Package is the authoritative workflow location for the active ID template, physical dimensions, orientation, quantity, and layout. Job snapshots retain the legacy `idSetup` structure for compatibility and also record package template information for new jobs.

## Diagnostics

The renderer maintains a 5000-entry visible session buffer and attaches one session ID to renderer log events. The main process uses a session ID and appends records to the persistent daily log file. Logs are not cleared on job completion or workflow transitions. Manual Clear remains an explicit operator action.

## Printing

The confirmed physical print baseline remains unchanged: 4×6 paper, 1800×1200 raster, 300 DPI, Actual Size/100%. No print raster/layout mathematics were intentionally changed for this release.

## Verification

`npm test` passes the complete existing regression suite plus the new v0.12.32 four-step workflow and continuous-session-log contracts.
