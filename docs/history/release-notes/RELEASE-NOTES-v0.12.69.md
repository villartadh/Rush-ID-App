# Rush ID Maker v0.12.69 — Final UI Freeze: Quality Confirmation & Accessibility/Scaling Validation

## Purpose
Close the remaining UI-freeze gap found during live v0.12.68 testing: an operator could manually move Final ID Quality from PASS back to CHECK and continue to Print without an explicit acknowledgement.

## Changes
- Adds a non-blocking **Quality check needs review** confirmation when Step 3 Final ID Quality is `CHECK`.
- Safe default is **Return to framing**; the operator can explicitly choose **Continue anyway**.
- `ADJUST` remains blocked by the existing framing safety rule; `PASS` continues directly.
- Adds keyboard-safe focus trapping, Escape-to-return, backdrop-to-return, and focus return to Auto Frame for the quality confirmation.
- Adds diagnostic evidence for CHECK confirmation opened / override accepted / continuation canceled.
- Adds `UI_VIEWPORT` runtime telemetry with effective viewport width/height, `devicePixelRatio`, screen dimensions, and responsive checkpoint classification.
- Adds Settings accessibility evidence logs for dialog-open focus target and focus restoration on close.
- Makes the historical v0.12.68 test forward-compatible with newer 0.12.x builds.
- Adds v0.12.69 regression coverage for the quality gate, keyboard lifecycle, viewport/scaling telemetry, Settings visibility, and frozen print/Reprint contracts.

## Frozen production contracts
No intentional changes to Electron sandbox/IPC security, YuNet, MODNet, Auto Frame mathematics, framing transforms, Photo Vault, persistence, package layout/pagination, Reprint routing, or 4×6 1800×1200 @ 300-DPI printing.
