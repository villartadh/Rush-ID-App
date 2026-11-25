# v0.13.1 Promotion Hold / Rejection Record

Status: NOT PROMOTED / IMMUTABLE EVIDENCE

v0.13.1 passed complete Windows technical acceptance: One-Click all phases PASS, 91/91 registered commands PASS, Playwright/Electron 41/41 PASS, exact 6x4 PDF proof PASS, and 100/125/150 display scaling PASS across all six fixtures.

Representative real-photo UAT then proved the normal/sharp portrait AI quality case as READY 100/100 with all six quality checks green, but exposed an operator-status coherence defect during printing. Recent activity showed `Preparing print task -> Print task ready -> Preparing print task`, leaving Current status stale on preparation after a completed ready event.

Root cause: `Print raster preparation started` is support telemetry emitted by raster generation and was incorrectly classified as an authoritative operator-facing PRINT working event. It could therefore overwrite `Print job submitted` / `Print task ready` even when no new printer submission had begun.

Disposition: preserve all v0.13.1 technical evidence and the successful normal/sharp AI UAT result, but do not promote v0.13.1. Roll forward to v0.13.2 with a narrow print-status state-coherence fix. Accepted baseline remains v0.12.121 until v0.13.2 technical acceptance and remaining real-photo AI UAT pass.
