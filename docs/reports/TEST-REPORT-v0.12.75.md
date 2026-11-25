# Test Report - Rush ID Maker v0.12.75

## Engineering results
- v0.12.74 source-housekeeping regression: PASS.
- v0.12.74 single-click launch regression: PASS.
- v0.12.74 historical LDC contract: PASS against archived release identity and live stable behavior.
- v0.12.75 packaging-integrity regression: PASS.
- v0.12.75 LDC UI contract: PASS.
- Pilot/LDC preflight: PASS with 0 required failures; clean-container dependency/model absence recorded as advisories.
- Complete historical `npm test`: PASS through v0.12.75.
- Targeted Gate `LDC-20260927083252-E3E4A7`: automated phases PASS; PENDING HUMAN.
- Full Gate `LDC-20260927083258-2D129A`: automated phases PASS; PENDING HUMAN.
- Support archive: PASS; SHA-256 `6f451b822ddeccc026fed83bfc9692b7ba33a2f695c4a0c8293f70c46f5637cc`.

## Distribution verification
- Source ZIP extraction: PASS.
- Version-matched packaging-integrity test from extracted ZIP: PASS.
- Pilot/LDC preflight from extracted ZIP: PASS, 0 required failures.
- `SOURCE-MANIFEST-v0.12.75.json`: 461 files verified, 0 mismatches.

## Remaining
Windows bootstrap with installed dependencies/models and one-click Launch / Focus acceptance are pending.
