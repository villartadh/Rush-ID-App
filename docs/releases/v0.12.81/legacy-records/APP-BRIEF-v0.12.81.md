# Rush ID Maker v0.12.81 - App Brief

## Release
**Evidence Status Reconciliation + Operator-Friendly Diagnostics**

Accepted baseline: **v0.12.80**. Proven rollback: **v0.12.79**. Frozen UI/physical-print reference: **v0.12.69**.

## Objective
Make everyday diagnostics understandable to an operator while preserving the full sanitized engineering record for archived evidence. Reconcile the LDC report/session state so completed Windows and visual-review checks stop appearing as stale pending instructions.

## In scope
- Replace the normal technical console presentation with a plain-language **App Status** panel.
- Show **Current status**, **What is happening**, and **What you should do**.
- Default Copy/Save actions to a human-readable status summary.
- Continue full technical capture in the background even while the panel is collapsed.
- Keep raw technical detail out of the normal monitor and expose it through archived evidence/support reports instead.
- Reconcile `gate-report.json`, `gate-report.md`, and settled `manifest.json` after visual-review/status changes.
- Keep the accepted Print-to-PDF phase and all photo/framing/layout/print contracts intact.

## Protected behavior
The accepted v0.12.80 production source contains 63 files. Only four monitor/report-boundary production paths are authorized to change: `src/index.html`, `src/ui.css`, `src/diagnostics/monitor.js`, and `src/main.js`. Photo processing, framing, package layout, print geometry, History/Reprint, backup, privacy and persistence logic are frozen.

## Acceptance
Engineering tests must prove technical evidence remains captured while the operator view excludes raw technical strings. On Windows, the one-click gate must pass UI automation and PDF_PRINT, visual evidence must be reviewed, and the changed App Status panel must remain readable/collapsible at 100%, 125%, and 150% OS scaling. Physical Epson + USB-camera verification remains deferred as a future higher-level hardware gate.
