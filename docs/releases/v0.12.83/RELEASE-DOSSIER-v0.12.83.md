# Rush ID Maker v0.12.83 Release Dossier

## Release identity and status

**Release:** v0.12.83  
**Title:** Automated Windows Display Scaling Gate + Restore Guardian  
**State:** Candidate - engineering-tested; native Windows scaling acceptance pending  
**Accepted baseline:** v0.12.80  
**Superseded candidate:** v0.12.82 - retained unchanged as evidence; not promoted before v0.12.83 development  
**Rollback baseline:** v0.12.79  
**Frozen UI / physical-print behavior reference:** v0.12.69

This dossier is the single authoritative release-specific record for v0.12.83. Historical release records remain under their versioned folders.

## Executive summary

v0.12.83 addresses the remaining manual acceptance gap for the operator-facing Rush ID Maker App Status and Local Development Control (LDC) status surfaces. The LDC now includes a guarded native Windows display-scaling test for 100%, 125%, and 150% scaling. The operator can run one scale or select **Test All & Restore**. Before changing Windows display settings, the controller records the current scale, probes every requested scale plus the original restore scale, and refuses to begin if safe restoration cannot be established.

The scaling controller launches the documented Windows Display Settings page through `ms-settings:display`, uses Windows UI Automation control patterns to select a scale option, and independently verifies the observed DPI/DPR through the running Electron environment. It does not write undocumented DPI registry values. A separate recovery guardian monitors the LDC process and requests restoration of the recorded original scale if the LDC terminates during the test. An unfinished recovery record is also checked on the next LDC startup.

At each target scale the LDC captures its own status surface and launches Rush ID Maker with isolated test data for a focused App Status smoke test. The test records device-pixel ratio, layout metrics, clipping/overflow findings, screenshots, and cleanup status. After the requested targets finish or fail, restoration to the original Windows scale is mandatory and separately verified.

No new photo-processing, framing, package-layout, print-geometry, backup, persistence, privacy, or customer-history behavior is introduced by v0.12.83.

## Scope and protected contracts

The accepted production baseline remains v0.12.80. The four App Status production files previously carried by v0.12.82 remain the only authorized production-source differences:

- `src/diagnostics/monitor.js`
- `src/index.html`
- `src/main.js`
- `src/ui.css`

v0.12.83 itself adds no further production `src/` changes. New implementation is restricted to LDC/tooling, automation, tests, release metadata, and documentation.

Protected contracts include:

- 4x6 raster geometry and Print-to-PDF proof remain unchanged.
- Physical Epson output is not inferred from PDF or display-scaling results.
- The normal LDC view remains plain-language and operator-oriented.
- Raw commands, paths, process details, hashes, and automation internals remain background evidence.
- Accepted v0.12.80 and rollback v0.12.79 are never edited in place.

## Installation, update, and rollback

1. Keep the accepted v0.12.80 folder intact.
2. Extract the v0.12.83 source ZIP into a new folder.
3. Open PowerShell in that extracted folder.
4. Run the release's normal one-click launcher / dependency bootstrap path.
5. Confirm the LDC shows Candidate v0.12.83 and Accepted baseline v0.12.80.
6. Run the ordinary One-Click Automatic Test first.
7. Run **Windows Display Scaling -> Test All & Restore**.
8. Review the captured screenshots locally before creating a support archive.

If v0.12.83 fails acceptance, retain its evidence and return to the separately preserved v0.12.80 accepted folder. Do not patch a distributed v0.12.83 ZIP in place or copy `node_modules`, `.face-engine`, `.ldc`, or user data between release folders.

## Operator manual

### Display Scaling Test controls

The LDC provides:

- **Test 100%** - validates 100% and restores the starting scale.
- **Test 125%** - validates 125% and restores the starting scale.
- **Test 150%** - validates 150% and restores the starting scale.
- **Test All & Restore** - validates 100% -> 125% -> 150%, then restores the scale that was active before the test.
- **Cancel Scaling Test** - stops the active scaling run; restoration still runs in the `finally` path.
- **Restore Original Scale** - uses the persisted recovery record from the current or interrupted scaling session.

### Expected normal behavior

1. The LDC reports the current Windows scale.
2. The test saves the original scale.
3. Preflight confirms that every target and the original restore value are selectable in Windows Settings.
4. The LDC changes to a target scale.
5. The LDC independently verifies the observed scale/DPR.
6. LDC and Rush ID Maker App Status layout checks run and screenshots are captured.
7. The sequence continues to the next requested scale.
8. The original scale is restored and verified.
9. The evidence folder becomes available for review.

Do not manually alter Windows display scaling while the automated scaling test is active.

### Recovery behavior

If the LDC closes unexpectedly after scaling begins, a separate guardian process reads `.ldc/recovery/display-scale-session.json` and requests restoration to the recorded original percentage. On the next LDC startup, the same recovery record is checked again before normal operation. If automatic restoration cannot be verified, use **Restore Original Scale** and then verify the Windows Display setting manually before continuing.

## Testing strategy and actual results

### Engineering tests completed in this source preparation environment

- Complete historical `npm test` regression chain through v0.12.83: PASS.
- v0.12.83 focused suite, including display-scale controller/UI/runner/LDC contracts, scoped production protection, documentation, and packaging integrity: PASS.
- v0.12.83 pilot/LDC preflight: PASS with 0 required failures; four environment advisories are expected on the non-Windows engineering host because Electron/Playwright runtime and optional local vision models are installed on the Windows release machine.
- Targeted LDC engineering gate: PASS for all executable engineering phases; overall remains PENDING HUMAN by design.
- Full LDC engineering gate: SETUP=PASS, REGRESSION=PASS, FULL_REGRESSION=PASS, CLEANUP=PASS, REPORT=PASS; native UI_AUTOMATION and PDF_PRINT are NOT APPLICABLE on this non-Windows host rather than being reported as false PASS results.
- Protected production scope: PASS - 59 accepted v0.12.80 files unchanged, the same four carried App Status files authorized, 0 failures.
- JavaScript syntax checks for new LDC/controller/guardian/smoke-runner code: PASS.

Native Windows setting changes cannot be proven on the non-Windows engineering host. The exact v0.12.83 candidate must therefore run on the Windows 11 reference machine before acceptance.

## Automatic Test Gate and Print-to-PDF evidence

The standard v0.12.82 Playwright/Electron one-click UI journey and exact 6x4-inch Print-to-PDF proof are retained. v0.12.83 adds a separate Windows display-scaling gate rather than replacing the normal Automatic Test Gate.

The standard gate remains responsible for:

- accepted workflow regression;
- isolated Playwright/Electron application journey;
- Settings/Backup UI assertions;
- narrow-viewport contract;
- one-page 6x4-inch Print-to-PDF proof;
- cleanup and normal evidence report.

The new display-scaling gate is responsible only for native Windows 100%/125%/150% operator-surface validation and safe restoration.

## Acceptance and remaining operator checks

v0.12.83 is not accepted from source-level engineering evidence alone. Required Windows acceptance cells are:

1. Standard One-Click Automatic Test: UI_AUTOMATION PASS and PDF_PRINT PASS.
2. Display Scaling **Test All & Restore**:
   - 100% Windows scale verified;
   - 125% Windows scale verified;
   - 150% Windows scale verified;
   - Rush ID Maker App Status PASS at each scale;
   - LDC status surface PASS at each scale;
   - original Windows scale restored and verified.
3. Operator visual/privacy review of captured scale screenshots.
4. Support archive integrity/privacy PASS.
5. Release owner acceptance of the exact v0.12.83 artifact.

Physical Epson + USB-camera validation remains deferred because this release does not alter device-sensitive print behavior.

## Privacy, diagnostics, and evidence handling

The scaling test uses isolated Rush ID Maker user data. It does not type customer information. Per-scale screenshots are treated as visual evidence and require operator review before support-archive inclusion. Technical controller output is retained in evidence files rather than shown as normal operator text.

Recovery state stores only test metadata needed to restore the display scale, such as release/session identity, original scale percentage, target percentage, and timestamps. It does not store customer photos, credentials, clipboard contents, or typed customer values.

## Known issues and limitations

- Native scaling automation depends on the Windows Settings accessibility/UI Automation tree. A future Windows Settings redesign can make the scale option undiscoverable; the controller must return BLOCKED rather than fall back to registry writes.
- A requested percentage can be unavailable on a particular monitor/resolution. This is a BLOCKED result, not a PASS.
- Custom or nonstandard starting scale values are allowed only when preflight can find the same percentage as a selectable restore option.
- The guardian can request restoration after an LDC crash, but final restoration verification requires the next LDC startup or operator review because the guardian is intentionally independent and minimal.
- Display-scaling PASS is not physical-printer PASS.
- Restore of application/business data remains outside this display-scaling feature.

## Recovery and support

If the scaling test reports a restore failure:

1. Click **Restore Original Scale** in the LDC.
2. Confirm the Current Windows Scale field returns to the recorded original value.
3. If it does not, open Windows Settings -> System -> Display and restore the original percentage manually.
4. Do not run another display-scaling test until the recovery record is cleared or the original scale is confirmed.
5. Preserve the session evidence and create a support archive after visual review.

## Traceability

| ID | Requirement | Implementation | Verification | Acceptance evidence |
| --- | --- | --- | --- | --- |
| SCALE-01 | Test real Windows 100/125/150% scaling | `display-scale-uia.ps1`, `display-scale-controller.js` | `display-scale-controller-v0.12.83.test.js` | Windows scale verification records |
| SCALE-02 | Restore the operator's starting scale | recovery state + `display-scale-guardian.js` + `finally` restore | controller/runner contract tests | restore=PASS in scaling report |
| SCALE-03 | Validate LDC operator surface | `captureLdcEvidence()` | runner contract | per-scale LDC JSON + screenshot |
| SCALE-04 | Validate Rush ID Maker App Status | `display-scale-smoke-runner.js` | runner contract | per-scale app JSON + screenshot |
| SCALE-05 | No undocumented DPI registry writes | Windows Settings UI Automation only | source assertion | controller contract PASS |
| SCALE-06 | Preserve production behavior | accepted v0.12.80 protected manifest | `scoped-production-protection-v0.12.83.test.js` | 59 unchanged + 4 authorized App Status paths |
| AUTO-01 | Existing automatic gate remains intact | existing LDC/Playwright architecture | historical/current gate tests | Windows one-click support evidence |
| PDF-01 | Existing print proof remains intact | existing Print-to-PDF phase | historical/current print tests | exact one-page 6x4 PDF proof |

## Conclusions and recommendations

v0.12.83 converts the remaining manual display-scaling acceptance cell into a guarded LDC-controlled Windows test while preserving explicit operator acceptance and recovery. The candidate should be promoted only after the exact Windows artifact completes both the standard One-Click Automatic Test and the new Test All & Restore scaling gate with reviewed evidence.

If the Windows Settings UI Automation tree changes in a future Windows release, update the UI Automation adapter in a new candidate; do not introduce hidden registry manipulation as a shortcut.

## Checksums and evidence references

Final source/handoff archive SHA-256 values are generated only after the v0.12.83 source manifest, release dossier PDF, package verification, and fresh-extraction checks are complete. Windows scaling support-archive checksums are generated by the LDC on the reference machine after the native gate runs.

External Windows API references used for this design:

- Microsoft Learn: Launch Windows Settings (`ms-settings:display`).
- Microsoft Learn: `GetDpiForWindow` and DPI/device-independent-pixel guidance.
- Microsoft Learn: UI Automation `ExpandCollapsePattern` and control-pattern guidance.
