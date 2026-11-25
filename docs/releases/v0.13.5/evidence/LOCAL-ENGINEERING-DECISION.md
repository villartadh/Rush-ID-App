# v0.13.5 Local Engineering Decision

**Decision:** LOCAL ENGINEERING PASS / WINDOWS LIVE UAT PENDING

- Pilot preflight: PASS, 0 required failures, 5 expected non-Windows advisories.
- Current-release v0.13.5 tests: PASS.
- Seven-photo automation contract: PASS.
- Focused gate dry run on the non-Windows engineering host: SETUP PASS, AI_UAT_CONTRACT PASS, AI_PHOTO_UAT NOT APPLICABLE, CLEANUP PASS, REPORT PASS. This does not substitute for Windows/YuNet execution.
- Historical package regression: all 160 package test groups were verified. The monolithic runner reached 136/160 PASS before the host tool execution timeout; groups 137–160 were then executed separately and all passed. This is segmented local engineering evidence, not a Windows acceptance session.
- Protected production source: PASS against accepted v0.12.121; no new production `src` changes were introduced by v0.13.5.
- Promotion remains blocked pending the actual Windows **Run 7-Photo AI UAT**, standard One-Click gate, and required 100%/125%/150% exact-HWND/WGC scaling evidence.
