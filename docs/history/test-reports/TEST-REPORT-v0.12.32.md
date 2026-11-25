# Rush ID Maker v0.12.32 Test Report

## Scope

- Four-step workflow conversion
- Custom template management moved to Package
- Continuous session diagnostic logging
- Existing print/layout behavior preserved by contract tests

## Automated result

`npm test` — PASS

This includes the complete pre-existing regression suite plus:

- `tests/workflow-4-step-v0.12.32.test.js`
- `tests/continuous-session-log-v0.12.32.test.js`

## Physical test

A fresh physical 4×6 print test remains a required operator verification after installing v0.12.32. The existing confirmed print baseline is not intentionally changed by this release.
