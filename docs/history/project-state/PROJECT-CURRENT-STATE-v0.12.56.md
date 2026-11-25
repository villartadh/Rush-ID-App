# Project Current State — v0.12.56

- Current candidate: v0.12.56 — Persistence Write Coalescing & Service Cleanup.
- Accepted live-Windows baseline: v0.12.55.
- Electron sandbox remains enabled and accepted.
- Customer field edits are coalesced through a 650 ms persistence coordinator and flush on blur/change.
- Customer metadata commits skip Photo Vault encryption.
- Unchanged source/processed assets are not rewritten during later history/print persistence checkpoints in the same active/restored job state.
- Reprint restores saved asset flags and persistence tokens before Step 3 review.
- Core workflow, framing, preview, quantity/sheet, DPI, and print behavior are unchanged.
- Full automated regression suite passes through v0.12.56; Windows operator acceptance is pending.
