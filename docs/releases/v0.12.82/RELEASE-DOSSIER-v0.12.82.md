# Rush ID Maker v0.12.82 Release Dossier

## Release identity and status

**Release:** v0.12.82  
**Title:** Release Dossier Consolidation + Operator-Friendly LDC Status  
**Status:** Candidate - engineering verification PASS; Windows/operator acceptance pending  
**Accepted baseline:** v0.12.80  
**Superseded candidate:** v0.12.81 - not promoted before v0.12.82 development  
**Rollback:** v0.12.79  
**Frozen UI / physical-print reference:** v0.12.69

This dossier is the single authoritative release-specific document for v0.12.82. It replaces separate release notes, test report, user manual, IMRAD report, and UI acceptance checklist files for new releases. Historical separate documents are preserved unchanged under `docs/releases/<version>/legacy-records/`.

## Executive summary

v0.12.82 combines the operator-friendly App Status work carried from v0.12.81 with two release-engineering improvements requested by the operator. First, the Local Development Control (LDC) diagnostic surface is redesigned as a readable operator status panel. Normal LDC use now explains current status, what is running, progress, result, and the next operator action without showing raw commands, stack traces, process paths, hashes, JSON, Playwright internals, or verbose command output. Full sanitized technical evidence continues to be captured in background evidence files and support archives.

Second, release documentation is consolidated. Versions v0.12.74 through v0.12.81 are moved from the repository root into versioned `legacy-records` folders. Beginning with v0.12.82, one Release Dossier in Markdown plus its PDF rendering contains the release summary, user/operator instructions, testing, results, acceptance, recovery, limitations, traceability, and evidence references.

No new photo-processing, framing, package-layout, print-geometry, backup, persistence, privacy, or customer-history behavior is introduced by v0.12.82. The accepted v0.12.80 production tree remains the protection baseline. The four App Status production files introduced in the superseded v0.12.81 candidate are carried forward for acceptance; v0.12.82 adds no additional production `src/` changes.

## Scope and protected contracts

### In scope

- Carry forward the v0.12.81 plain-language Rush ID Maker **App Status** behavior for acceptance in this candidate.
- Replace the LDC raw gate console with a plain-language operator status panel.
- Show LDC **Current status**, **What is running**, **Result**, **Progress**, **What you should do**, and recent plain-language activity.
- Keep raw command stdout/stderr, command lines, paths, stack traces, process details, hashes, internal IDs, and other engineering data out of the normal LDC status view.
- Continue writing complete sanitized command evidence to session `commands/` logs and related gate/evidence files.
- Preserve safe structured `AUTOMATION_EVENT` parsing only for understandable progress updates.
- Consolidate current release documentation into this Release Dossier.
- Move historical v0.12.74-v0.12.81 release-specific files into versioned `legacy-records/` folders without rewriting their contents.
- Update preflight, packaging tests, historical references, LDC plan, source protection, and handoff links for the new hierarchy.

### Protected production contracts

Accepted v0.12.80 contains 63 production `src/` files. Relative to that baseline:

- 59 files must remain byte-for-byte unchanged.
- 4 carried App Status files are authorized changes: `src/index.html`, `src/ui.css`, `src/diagnostics/monitor.js`, and `src/main.js`.
- v0.12.82 itself authorizes no additional production `src/` files.

The following remain protected: photo intake, background removal, manual matte correction, Auto Frame, framing quality/CHECK behavior, package layout, 4x6 print geometry, PrintEngine behavior, History/Reprint, Admin/privacy, backup, persistence, photo vault, and customer history.

## Architecture and implementation summary

### LDC operator status boundary

The LDC keeps the existing engineering pipeline but changes presentation:

`Gate runner -> sanitized command/evidence files -> report/support archive`

and separately:

`Gate events -> friendly phase mapper -> operator status panel`

The operator panel never becomes the source of truth for engineering evidence. The underlying command logs, automation report, gate report, session manifest, screenshots/trace, PDF proof, and support archive remain authoritative.

Friendly phase labels include:

- `SETUP` -> **Checking test setup**
- `REGRESSION` -> **Checking previously accepted functions**
- `UI_AUTOMATION` -> **Testing the application automatically**
- `PDF_PRINT` -> **Checking PDF print output**
- `FULL_REGRESSION` -> **Running the complete regression suite**
- `CLEANUP` -> **Cleaning temporary test data**
- `REPORT` -> **Preparing the test report**

Raw command output is not rendered in the ordinary LDC interface. Only safe structured automation progress events are parsed for readable status updates.

### Documentation hierarchy

The repository release-document model is now:

```text
docs/
  releases/
    README.md
    v0.12.74/
      legacy-records/
    ...
    v0.12.81/
      legacy-records/
    v0.12.82/
      RELEASE-DOSSIER-v0.12.82.md
      RELEASE-DOSSIER-v0.12.82.pdf
```

No separate `RELEASE-NOTES-v0.12.82.md`, `TEST-REPORT-v0.12.82.md`, `USER-MANUAL-v0.12.82.*`, `IMRAD-TECHNICAL-REPORT-v0.12.82.*`, `APP-BRIEF-v0.12.82.md`, or `UI-ACCEPTANCE-CHECKLIST-v0.12.82.md` is created.

## Installation, update, and rollback

### Fresh candidate test

1. Keep the accepted v0.12.80 folder untouched.
2. Extract the v0.12.82 source ZIP into a new folder.
3. Double-click `START-RUSH-ID-MAKER.bat`.
4. From PowerShell, the equivalent command is:

```powershell
& .\START-RUSH-ID-MAKER.bat
```

5. Allow first-run installation of pinned local dependencies if required.
6. In the LDC confirm Candidate **v0.12.82**, Accepted baseline **v0.12.80**, Protected production source **PASS**, and Automatic test readiness **READY**.
7. Run **Run One-Click Automatic Test** once.
8. Do not manually operate the automated Rush ID Maker window during the test.
9. Review captured visual evidence locally before approving it for support-archive inclusion.
10. Complete only the remaining Windows scaling checks listed under Acceptance.

### Rollback

If v0.12.82 fails acceptance, preserve its evidence and stop using the candidate. Return to the separately retained accepted v0.12.80 folder and run its launcher. Do not patch the distributed v0.12.82 ZIP or copy `node_modules`, `.face-engine`, session evidence, or user data between release folders.

## Operator manual

### Rush ID Maker App Status

The Rush ID Maker App Status carried from v0.12.81 is an operator-facing summary. It answers:

- **Current status**
- **What is happening**
- **What you should do**

Its normal Copy/Save actions produce readable summaries. Detailed sanitized technical evidence remains in background diagnostic storage and archived support evidence.

### LDC Test status

The LDC now presents the Automatic Test Gate in plain language. During normal operation the status panel shows:

- **Current status** - the state that matters now.
- **What is running** - the current readable test activity.
- **Result** - success, in progress, operator review remaining, blocked, or failure.
- **Progress** - a simple percentage progress indicator.
- **What you should do** - the next operator action.
- **Recent activity** - short plain-language updates only.

The normal status panel does not expose raw command stdout/stderr, command strings, filesystem paths, process IDs, hashes, stack traces, raw JSON, Playwright internals, or correlation metadata. Those details remain in the evidence/report workflow for developer/support analysis.

### Running the one-click test

Click **Run One-Click Automatic Test**. The expected Windows phases are setup, regression, application UI automation, PDF print proof, cleanup, and report. A full gate additionally runs the complete historical regression suite.

After completion:

1. Open the evidence folder.
2. Review screenshots/trace for private pixels.
3. Click **Mark visuals reviewed**.
4. Complete the required OS scaling checks.
5. Create the support archive only after evidence has settled.

### Support archive

The support archive is a separate local evidence artifact. It contains sanitized session evidence and integrity metadata. It is never automatically uploaded. Share only the support ZIP and checksum after visual privacy review.

## Testing strategy and actual results

### Required engineering order

1. Focused v0.12.82 test suite.
2. Current preflight.
3. Complete historical regression suite.
4. LDC targeted gate.
5. LDC full gate.
6. Source manifest generation and verification.
7. Separate source/handoff/support package creation.
8. Fresh-extraction focused tests and preflight.
9. Windows one-click Automatic Test Gate.
10. Windows 100%, 125%, and 150% scaling checks for changed operator-facing status surfaces.

### Engineering results

Final synchronized engineering verification completed successfully on the non-Windows engineering host. Windows-only renderer automation and PDF-print execution remain intentionally NOT APPLICABLE on this host and therefore stay pending for the reference Windows machine.

| Verification | Actual result | Evidence |
| --- | --- | --- |
| Focused v0.12.82 suite | PASS | LDC operator-status, documentation hierarchy, Playwright gate, LDC UI, scoped production protection, live packaging-integrity tests |
| Pilot/LDC preflight | PASS - 0 required failures; 4 expected local-runtime advisories | `tools/pilot-preflight-v0.12.82.js` |
| Complete historical regression | PASS | Full `npm test` through v0.12.82 |
| Protected production source | PASS | 59 unchanged / 4 carried authorized App Status changes / 0 failures / 63 current production files |
| Targeted LDC engineering gate | PENDING HUMAN | Session `LDC-20260928234135-AB4ECE`; required engineering phases PASS; Windows-only phases not run on this host |
| Full LDC engineering gate | PENDING HUMAN | Session `LDC-20260928234142-DC15E5`; SETUP, REGRESSION, FULL_REGRESSION, CLEANUP and REPORT PASS; UI_AUTOMATION and PDF_PRINT NOT APPLICABLE on this host |
| Engineering support archive | PASS | SHA-256 `be60b2660a440067b251a5c42c412fe34adf5e8c41950480665439806dec3bdb` |
| Source manifest | PASS | 597 release-controlled files verified byte-for-byte after synchronization |

The engineering result remains **PENDING HUMAN** because the candidate visibly changes the two operator-facing status surfaces. The Windows one-click UI/PDF run, visual privacy review, and real Windows 100%/125%/150% scaling cells must still be completed.

## Automatic Test Gate and Print-to-PDF evidence

The one-click gate retains the accepted Playwright/Electron automation and the Print-to-PDF regression introduced before this release. The live Windows journey must prove the current v0.12.82 release title, the carried Rush ID Maker App Status contract, the standard Settings/Backup UI assertions, narrow viewport behavior, and one exact 6x4-inch PDF page generated from the deterministic calibration raster.

Print-to-PDF is software/rendering evidence only. It does not prove physical Epson paper feed, printer-driver scaling, ink condition, mechanical alignment, or calibrated color.

Physical Epson + USB-camera/camera-assisted testing remains a future higher-level hardware gate when device-sensitive print behavior changes.

## Acceptance and remaining operator checks

v0.12.82 cannot be accepted from engineering evidence alone. Required Windows acceptance cells are:

- One-click `UI_AUTOMATION=PASS`.
- One-click `PDF_PRINT=PASS`.
- Captured screenshots/trace reviewed for private pixels and marked approved.
- Rush ID Maker App Status expanded/collapsed is readable and usable at Windows **100%**, **125%**, and **150%** scaling.
- LDC operator Test status remains readable and usable at Windows **100%**, **125%**, and **150%** scaling.
- No raw technical console material is visible in normal LDC status use.

Native Windows file/folder/printer dialogs are unchanged and are not required for this documentation/LDC-focused release. Physical Epson + USB-camera remains deferred.

## Privacy, diagnostics, and evidence handling

Safe interaction evidence records control activation, focus changes, safe navigation keys, timestamps, session ID, and non-sensitive control identifiers. Printable keys, typed values, clipboard contents, customer names/IDs, credentials, Admin PINs, photo data, and secrets are not recorded as raw interaction values.

Technical evidence may include sanitized command output, runtime diagnostics, test assertions, paths reduced/redacted by the sanitizer, and internal correlation data. This material is intended for evidence reports and support analysis, not ordinary operator interpretation.

Screenshots and Playwright trace can reveal pixels that text sanitization cannot remove. Visual evidence requires explicit local review before support-archive inclusion.

## Known issues and limitations

- Native Windows file/folder and physical-printer dialogs remain outside the current Playwright renderer journey unless a later Windows UI Automation adapter covers them.
- Restore remains intentionally disabled until a separately accepted restore release.
- Print-to-PDF validates software print geometry but not physical printer behavior.
- Physical Epson + USB-camera/camera-assisted validation remains a future higher-level hardware gate.
- v0.12.82 carries the unaccepted v0.12.81 App Status UI change; therefore the v0.12.82 acceptance run must close the real Windows scaling cells rather than assuming v0.12.81 acceptance.

## Recovery and support

If the candidate fails:

1. Stop or cancel the active test safely.
2. Preserve the session evidence directory and any support archive.
3. Record the visible operator-facing result and approximate time.
4. Do not delete evidence folders or modify the candidate in place.
5. Return to accepted v0.12.80.
6. Reproduce only the affected path as needed.
7. If the accepted baseline also fails, investigate environment, data, or device causes separately.

Operators should not be asked to interpret raw technical logs. Create a support archive and use its structured evidence for diagnosis.

## Traceability

| ID | Need / risk | Implementation | Verification | Acceptance |
| --- | --- | --- | --- | --- |
| LDC-READ-01 | LDC must be understandable to non-technical operators | Operator status cards, friendly phase mapping, plain recent activity | `ldc-operator-status-v0.12.82.test.js` | Windows visual review |
| LDC-READ-02 | Raw technical output must not clutter normal LDC status | Remove raw `<pre>` console and raw output rendering | static contract + support evidence checks | Operator confirms no technical clutter |
| LDC-EVID-01 | Simplification must not weaken evidence | Background sanitized `commands/` logs, gate report, automation report, manifest | gate runner tests + support archive | Support archive integrity/privacy |
| DOC-01 | Release docs must be orderly and non-duplicative | Versioned release folders + single current dossier | `documentation-hierarchy-v0.12.82.test.js` | Source/handoff review |
| DOC-02 | Historical evidence must be preserved | v0.12.74-v0.12.81 `legacy-records/` | historical tests + manifest records | No rewrite of accepted evidence |
| APP-STATUS-01 | Carried v0.12.81 App Status must remain understandable | Four authorized production files | historical v0.12.81 + current Playwright plan | Windows scaling 100/125/150 |
| AUTO-01 | One-click E2E must remain functional | Existing LDC/Playwright architecture | v0.12.82 gate tests | Windows UI_AUTOMATION PASS |
| PDF-01 | Routine print-pipeline proof must remain | Existing PDF_PRINT phase | v0.12.80 regression + v0.12.82 plan | Windows PDF_PRINT PASS |
| SAFE-01 | Accepted production behavior must remain protected | v0.12.80 source hashes | scoped protection test | 59 unchanged / 4 carried / 0 failures |
| HW-01 | PDF must not be mislabeled as physical proof | explicit deferred hardware gate | gate/report contract | DEFERRED |

## Conclusions and recommendations

v0.12.82 is intended to make the engineering control surface and source documentation easier to understand without reducing evidence quality. Promotion requires the actual engineering suite plus Windows operator evidence. If accepted, the single Release Dossier model should become the default for future Rush ID Maker releases, and raw technical LDC output should remain background-only unless an explicitly gated developer/support mode is later required.

Recommended next work after acceptance is limited to evidence-backed needs. Physical Epson + USB-camera validation remains reserved for future hardware-sensitive print changes rather than routine releases.

## Checksums and evidence references

Final engineering references available before distribution:

- focused/preflight/full historical regression: **PASS**;
- targeted engineering session: `LDC-20260928234135-AB4ECE`;
- full engineering session: `LDC-20260928234142-DC15E5`;
- source manifest inventory: **597** release-controlled files;
- engineering support ZIP SHA-256: `be60b2660a440067b251a5c42c412fe34adf5e8c41950480665439806dec3bdb`.

The source ZIP and handoff ZIP checksums are published in the adjacent distribution checksum files after the archives are created. They are intentionally not embedded inside this dossier because the dossier itself is contained in those archives; embedding an archive's own final digest would create a self-referential artifact. The future Windows acceptance support-session ID/checksum remains pending until the operator completes the reference-machine run.
