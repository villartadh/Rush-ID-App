# Rush ID Maker v0.13.3 - Rejection / Hold Record

**Release:** v0.13.3 - Advanced AI Phase 1: Print Status Acceptance Harness Coherence Hotfix  
**Decision:** **REJECTED / NOT ACCEPTED FOR PROMOTION**  
**Accepted protected baseline:** v0.12.121 remains immutable.  
**Source Candidate SHA-256:** `754625241047e29df24dc0abe084b4f5b66e5a123473f5e6b71b69ee22497406`

## Reason

The complete source-level regression gate passed, but representative real-photo AI threshold UAT failed 3 of 7 controlled categories. The failures are promotion blockers because materially defective photos were classified `READY 100/100`.

| UAT | Expected | v0.13.3 actual | Decision |
|---|---|---|---|
| AI-UAT-000 Original/reference | READY | READY 100/100 | PASS |
| AI-UAT-001 Soft/blurred | REVIEW | READY 100/100 | **FAIL** |
| AI-UAT-002 Dark/gloomy | REVIEW | REVIEW 70/100 | PASS |
| AI-UAT-003 Bright/overexposed | REVIEW | READY 100/100 | **FAIL** |
| AI-UAT-004 Low-resolution | REVIEW | REVIEW 80/100 | PASS |
| AI-UAT-005 Clear glasses | READY | READY 100/100 | PASS |
| AI-UAT-006 Difficult/mixed lighting | REVIEW | READY 100/100 | **FAIL** |

## Confirmed defects

1. **Blur false READY:** Laplacian variance about 235 exceeded the legacy `minSharpness=90`, so a visibly soft portrait was accepted.
2. **Facial overexposure false READY:** whole-frame mean luminance about 172/255 and highlight clipping about 5.5% stayed inside the legacy global limits, while facial highlight detail was visibly lost.
3. **Mixed-lighting false READY:** the Phase-1 inspector had no warm/cool side-balance metric, so strong orange/blue split lighting could not be surfaced.

Ten repeated runs of every controlled case were stable, so the defect is threshold/feature coverage rather than nondeterministic inference.

## Required next action

Proceed only through a new versioned candidate. Do not modify or promote v0.13.3 in place. The next scope is v0.13.4 - Real-Photo Quality Detection Hardening, limited to blur calibration, face-region overexposure detection, mixed-lighting balance analysis, and permanent regressions while preserving the accepted v0.12.121 core workflow.
