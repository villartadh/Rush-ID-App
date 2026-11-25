# Project Current State — v0.12.57

- Current candidate: v0.12.57 — Runtime Workflow Regression Harness.
- Accepted live-Windows baseline: v0.12.56.
- Electron sandbox remains enabled and accepted.
- v0.12.56 persistence write coalescing remains unchanged.
- New runtime-style harness drives production workflow-state, job-session, package-preset, layout, PrintEngine, and PrintJob modules.
- Six 2×2 photos are regression-locked to one 4×6 sheet/print page; nine 2×2 photos are locked to two sheets/pages.
- History/Reprint is regression-locked to Step 3 review before Step 4.
- Package mutation is regression-locked to invalidate downstream Package/Print completion.
- Production renderer contracts for Reprint routing, fixed 4×6/300-DPI raster math, Step 4 preview telemetry, and submitted sheet count are anchored by the new test.
- Core runtime production behavior is intentionally unchanged.
- Full automated regression suite passes through v0.12.57; Windows smoke acceptance is pending.
