# Rush ID Maker v0.12.44 — Test Report

## Automated regression

Command:

```powershell
npm test
```

Result: **PASS**

The complete automated suite passed, including the new `tests/framing-constraint-enforcement-v0.12.44.test.js` regression.

## Test focus

The new regression covers:

- template-derived maximum zoom for face-safe framing
- clamping of an extreme 5× zoom request
- clamping of extreme X/Y pan
- face containment after constraint application
- headroom preservation
- horizontal centering tolerance

## Operator test target

Repeat the v0.12.43 video scenario that exposed excessive zoom and pan in the Framing Workspace. The operator should be unable to reach an invalid face-safe composition through normal zoom and pan controls.

## Physical printer validation

Not verified by automated tests. Epson L11050 physical 4×6 validation remains required on the target Windows workstation.
