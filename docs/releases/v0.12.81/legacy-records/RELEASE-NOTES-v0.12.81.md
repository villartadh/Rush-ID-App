# Rush ID Maker v0.12.81 - Release Notes

## Evidence Status Reconciliation + Operator-Friendly Diagnostics

Based on accepted **v0.12.80**.

### Operator-facing diagnostics
- Renames the everyday diagnostic surface to **App Status** with a simple operator view.
- Shows plain-language **Current status**, **What is happening**, and **What you should do** cards.
- Hides stack traces, IPC/process detail, hashes, file paths, verbose telemetry and other engineering jargon from the normal view.
- `Copy summary` and `Save summary` export the simplified operator summary, not raw technical logs.
- `Clear status` clears only the visible operator history; it does not erase the background technical evidence.

### Evidence retained
- Full sanitized technical events continue to be retained in the main-session diagnostic system even when App Status is collapsed.
- Archived evidence/support reports continue to carry the technical material needed for diagnosis and reproducibility, subject to privacy/redaction controls.

### Evidence-status reconciliation
- Completed Windows UI/PDF and visual-review checks are removed from stale `PENDING HUMAN` instructions.
- Settled `manifest.json`, gate JSON/Markdown and support-archive metadata reconcile to the same overall status and acceptance summary.
- Native-dialog and future physical Epson/USB-camera gates remain explicit NOT APPLICABLE/DEFERRED where appropriate.

### Preserved
- Accepted v0.12.80 Print-to-PDF regression remains in the one-click gate.
- Photo, framing, layout and physical-print calculations are unchanged.
