# Rush ID Maker Local Development Control (LDC) — v0.12.70

## Architecture
The LDC is a separate Electron application located under `tools/ldc/`. It does not import or mutate production renderer state. Its production interaction is limited to launching the Rush ID Maker app and reading/verifying source/test/release files.

```text
LDC renderer (sandboxed)
        ↓ narrow IPC
LDC main process
   ├─ protected-source verifier
   ├─ automatic gate runner
   ├─ session evidence store
   ├─ support archive builder
   └─ optional Rush ID Maker launcher

Accepted v0.12.69 src/ ── SHA-256 manifest ──> blocking SETUP check
```

## Security boundary
- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true`
- renderer receives only narrow methods through `preload.cjs`
- test commands are fixed by code; the UI does not accept arbitrary shell commands
- command windows are hidden on Windows

## Protected source
`protected-baseline-v0.12.69.json` inventories every file under the accepted baseline `src/`. `verifyProtectedSource()` checks:
- missing files,
- hash changes,
- unexpected new production files,
- expected/actual file counts.

Any mismatch makes SETUP fail and blocks downstream automated phases.

## Automatic Test Gate
The targeted gate runs:
1. **SETUP** — version, protected source, run-owned fixture.
2. **REGRESSION** — v0.12.69 frozen contract + v0.12.70 LDC regression.
3. **UI_AUTOMATION** — static/security/native UI contract assertions; it does not claim Windows visual acceptance.
4. **CLEANUP** — removes only the active session's `temp/` folder and verifies removal.
5. **REPORT** — JSON/Markdown results and explicit pending-human cells.

Full Gate additionally runs the complete `npm test` historical regression suite.

A clean automated run ends as **PENDING HUMAN**, not PASS, until Windows UAT is completed.

## Evidence session
Stored under `.ldc/sessions/<session-id>/`:
- `manifest.json`
- `interactions.ndjson`
- `gate-report.json`
- `gate-report.md`
- `commands/*.log`

Printable keys and typed values are redacted. Clipboard contents and pixel captures are not collected by the LDC Foundation.

## Support archive
A settled session can be exported to `.ldc/support/` as a standalone ZIP. Before creation, text evidence is scanned for common unredacted secret patterns. The ZIP includes a source inventory and SHA-256 sidecar. It remains separate from release source/handoff ZIPs and is never uploaded automatically.

## Known boundary
v0.12.70 does not yet automate the production Rush ID Maker Windows UI. The LDC itself provides a native control surface and deterministic source/test execution. A future release may add mapped Windows UI automation only after its fixtures, cleanup model, assertions and privacy rules are separately approved and tested.
