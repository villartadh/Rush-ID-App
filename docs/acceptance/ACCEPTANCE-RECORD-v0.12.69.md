# Acceptance Record — Rush ID Maker v0.12.69

**Release:** v0.12.69 — Final UI Freeze: Quality Confirmation & Accessibility/Scaling Validation  
**Acceptance date:** 2026-09-27  
**Status:** **ACCEPTED / PROTECTED BASELINE**  
**Successor candidate:** v0.12.70 LDC Foundation

## Acceptance cells closed
- Normal Windows desktop workflow: PASS.
- Windows 125% scaling / DPR 1.25: PASS.
- Windows 150% scaling / DPR 1.5: PASS.
- Settings accessibility/focus lifecycle: PASS.
- Step 3 framing usability and Auto Frame: PASS.
- `CHECK` state generation: PASS.
- CHECK Return to framing: PASS.
- CHECK Escape cancellation: PASS with diagnostic reason `escape`.
- CHECK Continue anyway/operator override: PASS with explicit audit warning.
- Step 4 package preview after override: PASS, 1800×1200 @ 300 DPI.
- Existing History/Reprint and print-submission workflow exercised without a release-blocking regression.

## Evidence retained from operator testing
The acceptance decision was based on exported v0.12.69 diagnostic logs and screen recordings supplied during the 2026-09-27 Windows test cycle. The final Escape test log explicitly distinguished `reason: "escape"` from the separate Return-to-framing action, and the override log recorded `reason: "operator-override"` before Step 4 preview generation.

## Promotion decision
v0.12.69 is the accepted UI-frozen baseline for subsequent work. It must not be edited in place. New development starts from a clone and protects the accepted production contracts through regression tests and, for v0.12.70, a SHA-256 manifest of the entire accepted `src/` tree.

## Intentional warning semantics
`WARN FRAMING Quality CHECK override accepted` is an operator-audit warning, not a release failure. It records informed continuation with a CHECK result.
