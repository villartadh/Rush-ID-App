# v0.12.102 Rejection Record

**Release:** v0.12.102 - Frame & Package Control Hierarchy + Preset Management  
**Decision:** REJECTED / NOT ACCEPTED  
**Windows scaling session:** `LDC-20261001131704-62061F`  
**Support ZIP SHA-256:** `b8747afe2cae9df6ae8ff087fbb1e070336049baedd0e1783ff75f202e989278`

## What passed
- Windows 100%, 125%, and 150% display scaling each reported PASS.
- Rush ID Maker and LDC layout issue arrays were empty at all three targets.
- Original 100% scale was restored successfully.
- ZIP CRC and support evidence hashes were internally consistent.
- Operator visual review was approved.

## Why the candidate was rejected
1. `tools/ldc/lib/display-scaling-runner.js` hard-coded session baseline `0.12.90` instead of deriving accepted baseline `0.12.101`. Metadata mismatch blocks acceptance.
2. `display-scale-smoke-runner.js` captured the historical Step 4 Print readiness fixture instead of the Step 3 Frame & Package hierarchy actually changed by v0.12.102. The scaling run therefore did not directly prove the changed UI at 100/125/150%.
3. The uploaded archive was a `WINDOWS_DISPLAY_SCALING` session only; it did not contain the standard One-Click six-phase UI/PDF evidence required for final release acceptance.
4. `MANIFEST.json` still carried a stale release-title value from the v0.12.101 baseline-promotion release.

The Step 3 production UI changes are preserved unchanged in v0.12.103.
