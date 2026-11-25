# Rush ID Maker v0.12.108 - WGC Frame Artifact Path Resolution Hotfix

**State:** Engineering candidate  
**Accepted immutable production baseline:** v0.12.101  
**Rollback/reference:** v0.12.100  
**Supersedes for testing:** v0.12.107 (rejected)  
**Production source changes in v0.12.108:** none relative to v0.12.107

## Abstract

v0.12.108 corrects a Windows display-scaling evidence-path defect discovered in the v0.12.107 acceptance run. v0.12.107 successfully changed the scaling architecture to exact-HWND Microsoft WinApp UI Automation plus WinApp recording with explicit `mode: wgc`, but the LDC searched for frame artifacts in `*.mp4.frames`. WinApp CLI 0.7.0 returned the actual frame directory as `*.frames` alongside the MP4 and included that directory explicitly in `frameArtifacts.directory`. v0.12.108 treats the reported directory as authoritative and derives a basename-without-video-extension fallback. No Rush ID Maker production behavior is changed.

## Introduction

The display-scaling gate must provide trustworthy native evidence at real Windows 100%, 125%, and 150% scaling while avoiding false failures caused by evidence-tool implementation details. The v0.12.107 Windows session demonstrated that exact-HWND UI Automation and WGC recording worked, but the adapter failed after recording because it resolved the wrong frame directory.

## Methods

- Clone the exact v0.12.107 Source Candidate non-destructively.
- Preserve accepted v0.12.101 production protection.
- Modify only LDC/test/release-control files.
- In `tools/ldc/lib/winapp-ui-automation.js`:
  - use `payload.frameArtifacts.directory` when WinApp reports it;
  - otherwise derive `path.join(videoDir, videoBasenameWithoutExtension + ".frames")`;
  - preserve explicit `mode === "wgc"` requirement and fail-closed frame validation.
- Add SCALE-108-001 using the exact Windows WinApp JSON shape from session `LDC-20261002034942-08101D`.
- Add SCALE-108-002 proving fallback derivation never produces `*.mp4.frames`.
- Run preflight, release-specific tests, full historical/current regression, targeted/full LDC gates, source protection, packaging integrity, and fresh-extraction verification.

## Results

Engineering evidence is clean:

- Preflight: PASS with 0 required failures; non-Windows dependency/model checks remain advisory.
- v0.12.108 release-specific suite: PASS.
- Full historical/current regression: PASS, 141/141 package test groups.
- Targeted LDC session `LDC-20261002041315-1B54A3`: 60/60 command results PASS; status PENDING HUMAN only because Windows-native PDF/visual acceptance is external to this engineering host.
- Full LDC session `LDC-20261002041339-FB431C`: 61/61 command results PASS; FULL_REGRESSION PASS.
- Protected production source: PASS against v0.12.101, 63 expected/actual, 61 unchanged, exactly two authorized UI files (`src/index.html`, `src/ui.css`), 0 failures.
- SCALE-108-001/002: PASS against the exact v0.12.107 Windows WinApp recording-result shape.
- Source packaging/fresh-extraction verification is performed after final evidence synchronization.

The remaining gate is Windows acceptance on the exact packaged bytes.

## Discussion

The v0.12.107 failure did not indicate a WGC failure. The Windows evidence explicitly reported `mode: "wgc"` and produced frame artifacts. The defect was solely the LDC's incorrect path construction after a successful recording. v0.12.108 therefore keeps the proven Windows-native architecture and corrects only artifact discovery.

## Conclusion

v0.12.108 should proceed to Windows acceptance only if all engineering gates pass and the exact candidate package verifies cleanly. Final acceptance still requires both a standard One-Click support archive and a full 100/125/150% display-scaling support archive.

## Recommendations / Acceptance Gates

- [ ] Standard One-Click gate: all six phases PASS.
- [ ] `AUTO-RPR-001` PASS.
- [ ] `AUTO-PDF-001` PASS.
- [ ] Display scaling: 100%, 125%, 150% PASS.
- [ ] Original Windows scale restored.
- [ ] Exact-HWND UI Automation PASS at every scale.
- [ ] Recording result explicitly `mode: wgc` at every scale.
- [ ] Reported frame-artifact directory resolves and a real frame is promoted.
- [ ] Step 3 `frame-package-preset-management` fixture has no clipping/overlap/overflow.
- [ ] Secondary Print-readiness scaling remains clean.
- [ ] Physical Epson print is not required because print/layout production source is unchanged.

## Roadmap Continuity

After v0.12.108 acceptance, the next documented UI-debt item remains **Settings/Admin density and operator hierarchy**. CRM, pricing/cashier, and reporting remain deferred.
