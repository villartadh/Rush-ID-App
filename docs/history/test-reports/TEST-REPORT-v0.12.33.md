# Rush ID Maker v0.12.33 Test Report

## Scope

- Built-in/saved template selection synchronization
- Prevent stale custom-template draft override
- Review → Package return synchronization
- Realtime Orientation Preview synchronization
- Orientation card and dimension refresh
- Existing four-step workflow, continuous logging, package, layout, and printing contracts preserved

## Automated result

`npm test` — PASS

The complete existing regression suite passed, including the new v0.12.33 synchronization contract.

## New regression contract

`tests/custom-template-preview-sync-v0.12.33.test.js` — PASS

## Physical test

A fresh physical 4×6 print test remains required after installing v0.12.33. The print raster/layout mathematics were not intentionally changed.
