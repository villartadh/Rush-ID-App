# Rush ID Maker v0.12.70 — Local Development Control (LDC) Foundation

**Technical Project Report — IMRAD Format**  
**Project:** Rush ID Maker  
**Release:** v0.12.70  
**Date:** 2026-09-27  
**Status:** Candidate; Windows operator acceptance pending

## Abstract
Rush ID Maker v0.12.70 introduces a Local Development Control (LDC) foundation after acceptance of the v0.12.69 final UI-freeze baseline. The objective is to improve release safety, test traceability, diagnostic evidence and reproducibility without changing accepted production image-processing or printing behavior. The method uses a separate sandboxed Electron control application under the engineering tools layer, a SHA-256 manifest of the complete accepted production `src/` tree, phase-based automatic test execution, per-session evidence manifests, privacy-aware interaction metadata, verified run-owned cleanup and local support-archive generation. Automated tests verify that the v0.12.69 production source remains hash-identical, the LDC renderer is isolated from Node privileges, evidence redacts printable keys and typed values, support archives are integrity checked, and human/device acceptance remains explicitly pending when automation cannot establish it. Results in this source package are limited to source-level and local automated evidence generated during development; Windows-native LDC usability remains pending operator testing. The release demonstrates a non-destructive path for continuing development from an accepted baseline while retaining rollback and avoiding false claims of physical-device verification.

## 1. Introduction

### Background of the Study
Rush ID Maker is an offline-first Windows desktop application for ID-photo preparation and 4×6 printing. By v0.12.69, its operator UI, CHECK review/override behavior, display scaling, History/Reprint workflow and print contracts had reached an accepted UI-frozen baseline. Continued development therefore requires stronger controls against accidental regression of already accepted code.

### Statement of the Problem
The project previously depended on command-line release checks, Markdown procedures and manually assembled evidence. These mechanisms are useful but make it easier to run incomplete gates, lose correlation between actions and logs, or accidentally modify a protected baseline while starting the next release.

### General Objective
Develop a local release-engineering control foundation that preserves the accepted v0.12.69 production source while making baseline verification, testing, evidence collection and support export more deterministic and auditable.

### Specific Objectives
1. Protect the complete accepted production `src/` tree with SHA-256 verification.
2. Provide a sandboxed LDC interface for G0–G7 status and controlled test execution.
3. Record each gate run as a uniquely identified evidence session.
4. Redact or avoid sensitive user inputs in engineering evidence.
5. Separate automated evidence from Windows/operator and physical-device acceptance.
6. Produce a local support ZIP with source inventory and checksum.

### Scope and Limitations
This release changes engineering infrastructure only. It does not intentionally alter production photo processing, framing, layout, printing, persistence or History/Reprint behavior. It does not automate physical print validation and does not yet provide production-app Windows UI automation. Windows LDC UAT is pending.

## 2. Review of Related Systems and Standards
The project discipline uses lifecycle, requirements, quality, test-documentation and secure-development concepts drawn from ISO/IEC/IEEE 12207, ISO/IEC/IEEE 29148, ISO/IEC 25010, ISO/IEC/IEEE 29119, NIST SSDF and OWASP development guidance as practical references. These references motivate traceable requirements, explicit evidence states, secure boundaries, repeatable verification and post-release support. The project's IMRAD report structure and per-release manual are project policies rather than claims that those standards mandate an academic paper for each software release.

## 3. Methods

### Development Method
The release follows ordered gates: G0 Baseline, G1 Requirements, G2 Design, G3 Implementation, G4 Verification, G5 Acceptance, G6 Distribution and G7 Operation. The accepted baseline is cloned; production source is not edited in place.

### Architecture
The LDC is a separate Electron application using a sandboxed renderer, context isolation and a narrow preload bridge. Fixed test commands execute from the LDC main process. A protected-source verifier compares current `src/` files with a v0.12.69 SHA-256 manifest.

### Evidence and Privacy
Each run creates a session ID and stores command logs, a manifest, interaction metadata and gate reports. Printable keys, typed values and sensitive fields are redacted. Clipboard and pixel evidence are not captured by default. Support export scans text evidence for common secret patterns before writing a ZIP and SHA-256 sidecar.

### Test Plan
- Targeted release test: LDC foundation and protected-source contract.
- LDC UI/security source contract test.
- Evidence redaction/support-archive unit test.
- Historical v0.12.69 quality/accessibility contract.
- Full historical `npm test` regression.
- v0.12.70 pilot/LDC preflight.
- Windows native UAT using `UI-ACCEPTANCE-CHECKLIST-v0.12.70.md`.

## 4. Results
At source-package preparation time, v0.12.70 contains the LDC foundation, protected baseline manifest, automatic gate runner, evidence session implementation, support archive builder, release-specific tests and documentation. The automated result must be taken from the generated test logs and gate reports; Windows-native acceptance remains **PENDING HUMAN** until the operator runs the versioned checklist. No physical-print claim is made for this infrastructure-only release.

## 5. Discussion
The central design decision is separation rather than modification. By keeping LDC code under `tools/ldc/` and verifying the entire production source against the accepted baseline, the release reduces the risk that engineering infrastructure work silently changes image or print behavior. Reporting an automated clean run as `PENDING HUMAN` is intentional: a source/UI contract does not prove the native Windows experience. The limitation is that the LDC Foundation does not yet automate the production application itself. This is acceptable because automation should be added only with bounded fixtures, observable assertions, cleanup and privacy controls.

## 6. Conclusions
v0.12.70 establishes a safer post-freeze engineering foundation for Rush ID Maker. The design supports protected-baseline verification, controlled testing, traceable evidence, privacy-aware support export and explicit separation of automated and human/device acceptance. Promotion still depends on Windows operator acceptance.

## 7. Recommendations
1. Complete the v0.12.70 Windows LDC UAT before promotion.
2. Preserve v0.12.69 unchanged as the rollback/accepted baseline until v0.12.70 is accepted.
3. Add production-app UI automation only in a later scoped candidate after fixture and cleanup contracts are defined.
4. Continue using separate source, handoff and support archives with independent checksums.

## References
- ISO/IEC/IEEE 12207:2026, Systems and software engineering — Software life cycle processes.
- ISO/IEC/IEEE 29148:2018, Systems and software engineering — Life cycle processes — Requirements engineering.
- ISO/IEC 25010:2023, Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model.
- ISO/IEC/IEEE 29119 series, Software and systems engineering — Software testing.
- NIST SP 800-218, Secure Software Development Framework (SSDF) Version 1.1.
- OWASP Software Assurance Maturity Model (SAMM).

## Appendix A — Release Evidence
See `TRACEABILITY_MATRIX.md`, `TESTING.md`, `RELEASE-NOTES-v0.12.70.md`, LDC session reports and `UI-ACCEPTANCE-CHECKLIST-v0.12.70.md`.
