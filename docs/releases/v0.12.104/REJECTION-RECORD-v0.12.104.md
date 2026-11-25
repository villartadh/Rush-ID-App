# Rush ID Maker v0.12.104 — Rejection Record

**State:** REJECTED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.101  
**Windows scaling session:** `LDC-20261002012337-85999E`  
**Support ZIP SHA-256:** `36b4643b96f1aa22f6b04e4e1971252ca64a93542791b459a464e59557a84abf`

## Evidence

The protected-baseline loader hotfix worked: the Windows display-scaling session started and reported baseline `0.12.101`. At 100%, Windows scale verification and LDC foreground/layout proof passed. Rush ID Maker evidence then failed before Step 3 capture because both exact-HWND foreground-helper PowerShell processes exceeded their outer process budgets (15 s Verify, 17 s Focus) and returned timeout code 124 rather than a structured Windows foreground result. Original 100% scale restoration passed.

The support archive contained 9 manifest-listed evidence files; all 9 independently matched byte size and SHA-256, with only `support-archive-manifest.json` as the additional ZIP entry.

## Disposition

v0.12.104 is rejected. The Step 3 production UI remains carried forward unchanged. v0.12.105 hardens only LDC/test/release-control timing around exact-HWND foreground verification; the OS-level foreground requirement is not weakened.
