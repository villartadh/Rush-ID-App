# v0.12.105 Supersession Record

**Release:** v0.12.105 - Display Scaling Foreground Verifier Timeout Hardening  
**Status:** SUPERSEDED / NOT ACCEPTED  
**Accepted baseline remains:** v0.12.101

## Evidence
Windows scaling session `LDC-20261002014813-B9D3AD` used the correct v0.12.101 baseline but failed at the first 100% target because the LDC exact-HWND foreground verifier timed out. Both the owner verification and native fallback ended with helper-process timeout code 124 after the hardened 45,000 ms budget. Rush ID Maker Step 3 scaling evidence therefore did not run.

The uploaded support archive checksum matched `7aea7f9d34498a8df6e983dda837b3aa994605cb19d1301dddf6beef8b50ea35`.

## Disposition
Do not increase the PowerShell foreground timeout again. v0.12.106 replaces foreground-dependent acceptance evidence with Microsoft WinApp CLI exact-HWND UI Automation plus Windows.Graphics.Capture while retaining real Windows scale selection/restoration.

No v0.12.105 production code is promoted as an accepted baseline.
