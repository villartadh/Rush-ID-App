# Rush ID Maker v0.13.2 - REJECTED / NOT ACCEPTED

Windows One-Click session `LDC-20261005101827-CFAB16` failed acceptance. External support ZIP SHA-256: `12e93bc421a4768dd4a6ee5e6623b3fb63b82686b775524b2bbbc3a258fa8dff`. ZIP CRC passed and all 1,564 manifest-controlled evidence files independently matched size/SHA-256.

Blocking findings:
- `v0.12.86 operator status deduplication` was still executed directly and failed because its historical expectation is intentionally superseded by v0.13.2.
- `AUTO-PRINTSTAT-132` failed before exercising the state sequence because the harness waited for `#monitorStatusTitle` to be visible while App Status is intentionally collapsed by default.
- One-Click overall status FAIL; v0.13.2 is immutable rejected evidence.

The underlying v0.13.2 product status logic remains carried forward for correction/verification in v0.13.3.
