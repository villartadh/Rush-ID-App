# Rush ID Maker v0.12.78 — Release Notes

## One-Click Automatic Test Gate — Playwright/Electron Evidence Foundation

Based on accepted v0.12.77. This candidate adapts the proven Explore Camotes Automatic Test Gate evidence pattern to Rush ID Maker's native Electron application.

### Added
- One-click **Run One-Click Automatic Test** action in the LDC.
- Pinned `playwright-core` 1.63.0 Electron automation driver.
- Versioned automation plan at `tools/ldc/automation/plan-v0.12.78.json`.
- Isolated test-only Electron `userData` path under the active LDC session.
- Safe interaction metadata for LDC and automated app controls; printable key content and typed values are redacted/not captured.
- Per-step screenshots plus Playwright trace screen timeline.
- Application runtime log collection from the isolated test instance.
- Verified cleanup of run-owned test userData.
- Explicit visual-evidence review gate before screenshot/trace inclusion in support ZIP.
- Live Playwright step status in the LDC monitor.

### Preserved
Normal app launch, photo workflow, framing, Auto Frame, package/layout, print, History/Reprint, Settings/Admin/privacy, backup create/validate, diagnostic monitor, and the v0.12.77 accepted UI behavior remain protected.

### Still PENDING HUMAN / device
Native Windows file/folder/print dialog behavior, OS 100%/125%/150% scaling when a future release changes production layout, and physical printer output correctness.

### Engineering verification
- Focused v0.12.78 tests: PASS.
- Source preflight: PASS, 0 required failures.
- Complete historical regression: PASS through v0.12.78.
- Protected production source: 62 unchanged v0.12.77 files; 1 authorized test-isolation change; 0 failures.
- Targeted engineering gate `LDC-20260928043325-BCEF2D`: PENDING HUMAN after required engineering phases PASS.
- Full engineering gate `LDC-20260928043326-8B11C2`: PENDING HUMAN; live Playwright Electron journey is NOT APPLICABLE on the non-Windows engineering host; full regression and cleanup PASS.
- Engineering support ZIP SHA-256: `ba85ed7cdce21bf2fe24356c98c92cd2fafeaa681ca72db5df728e5662fab71c`.
