# UAT harness hardening — development branch

Parent: v0.13.5 source candidate (not promoted). This is a development checkout, not a packaged or accepted release. The original v0.13.5 integrity manifest is deliberately preserved, and must be regenerated for a future versioned candidate.

- Continue through per-photo execution failures and record a sanitized failure row.
- Persist complete UAT evidence before rejecting unstable reference results.
- Require seven unique cases, eight runs, and a stable pair of reference runs.
- All 64 tracked production source files under `src` remain unchanged.

Verification: 16 applicable existing targeted release checks passed; 11 mocked failure-path/report checks passed. Native Windows, production YuNet inference, exact-HWND/WGC scaling, full historical regression, and release packaging are still pending. Do not treat mocked execution as native UAT.

Run the new focused checks from the repository root:

```sh
node tests/ai-photo-uat-failure-paths.dev.cjs .
```
