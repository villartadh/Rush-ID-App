# Current handoff — Business Layer / USDM v1.2

- Accepted v0.13.6: aa83823d538a0181d9f05f205c6d2f6f6c5f8968; [release and immutable source tag](https://github.com/villartadh/Rush-ID-App/releases/tag/v0.13.6), accepted/v0.13.6. Archive SHA256 d4494afe0b27a6c2b76d548dc7b2048917ebb0ac9ccbb309a3f8f5d84f84bbdb. Owner attested all three human gates and authorized promotion; [acceptance](https://github.com/villartadh/Rush-ID-App/issues/1), [publication verification](https://github.com/villartadh/Rush-ID-App/actions/runs/46588878325). v0.12.121 rollback preserved; main unrelated history, unchanged.
- Active development: development/business-layer. First slice: standalone PHP-centavo quote calculation, immutable price snapshots, invalid input and overflow rejection; no payment, persistence, printing or UI integration. Run node --test business/quote.test.cjs; exact accepted app diff guard on both OS. Full prior app engineering evidence remains applicable to the unchanged accepted app; new application candidate requires full gates. Next after verified pricing core: authorized service catalog and order lifecycle design, then isolated integration with regression and UAT.
- Canonical USDM: see AGENTS.md. No customer data in public GitHub, no promotion without exact package evidence and authorization.

## Previous handoff (historical)

# Current handoff — development / USDM v1.2

- Canonical repository: https://github.com/villartadh/Rush-ID-App; public by owner authorization.
- Governing framework: [USDM v1.2, Library version 2](https://chatgpt.com/library?file_id=libfile_7ba15f0307b081918904eeb08a3cf872&account_id=personal); project contracts in AGENTS.md.
- Accepted baseline: v0.12.121 (protected production manifest in tools/ldc/protected-baseline-v0.12.121.json; accepted source archive is separate; no baseline Git SHA asserted).
- Immutable imported candidate: v0.13.5, 2f03a341a6eae8b529749cd6c7f3da1bfd9449f3, NOT PROMOTED. Development parent a4812b2d98d830ca1221d90006f99b3a71be8759 adds UAT failure reporting, production source unchanged.
- Active branch: development/uat-hardening. Main is reserved; no release promotion. Original release manifest intentionally unchanged in development.
- Current milestone: bootstrap hosted engineering CI on this branch, preserving historical regression and mocked failure-path checks. Linux hosted gate verified on eef7247f5a9288902d68a1d92be7f70aea310b39: https://github.com/villartadh/Rush-ID-App/actions/runs/46553000150. Extend the existing workflow with hosted Windows locked runtime, development regression, real Electron standard plan and PDF proof. Separate from exact release/native DPI and hardware acceptance.
- Development identity gap: standard release regression failed only at the final packaging integrity assertion on changed harness bytes (159/160 groups passed). The original candidate packaging test passed 1544/1544 in its immutable checkout. Development-only gate executes all behavior checks against development and the unmodified packaging test against the exact original candidate. Exact new release packaging remains pending; no release gate is weakened.
- Windows CI incident WIN-MOCK-PATH-001: run 46553491811 at 12870dc4b36602b34f92db60d2fad7d65ff1ea84 passed Linux, Windows dependencies/runtime/protected source; mocked missing-repeat scenario failed because fixture override matched only POSIX separators. Deterministic repair attempt 1: use native path.resolve/path.join equality, retaining all assertions. Local 11/11 PASS; fresh Windows CI required.
- Verified Windows/Linux development checkpoint: e27f3a3d9719a71212e61c5183b65c0ba6ffaca0, https://github.com/villartadh/Rush-ID-App/actions/runs/46553675693 (160/160 regression groups per OS, 42/42 actual Windows Electron steps, PDF and cleanup PASS). WIN-MOCK-PATH-001 resolved.
- Current slice: hosted real seven-photo AI engineering gate, model SHA-256 pin, fresh production diagnostic event per photo, fail closed on Haar fallback or missing event; eight YuNet confirmations required. Only sanitized case result matrix enters public CI logs. No production source changes.
- Hosted AI defect AI-LIGHT-006: a9d81353422213da5f1bf079e8e72e24f6d47c7b / run 46555041858: Linux PASS, Windows standard Electron/PDF PASS, YuNet confirmed 8/8, expectations 7/8. AI-UAT-006 returned READY rather than REVIEW and lacked required lighting warning. No change to fixtures or expectations. Add bounded lighting diagnostic values from existing UI for pinned synthetic fixtures only to distinguish detector-region versus threshold error before production calibration. Native reference-machine scaling/WGC, exact versioned release packaging and applicable human/physical acceptance remain pending.
- AI-LIGHT-006 diagnostic run 46555620882 at 6498712aced39bb89b6872a18f5a41b70491710f confirmed 8/8 YuNet, 7/8 quality. Whole-face temperature delta reference 0.08 vs mixed 0.10; brightness 32 vs 36; original threshold 0.22. Repair attempt 1: retain original checks and add bilateral strong opposing rim-color coverage (at least 20% usable samples per side, red/blue opponent thresholds +0.35/-0.15, minimum eight samples per band) using bounded peripheral bands of actual detector region. Scope exactly already-authorized photo-quality-inspector; no automatic mutation, no expectation/fixture changes. Regression includes mirrored mixed light, single rim, neutral shadow and missing face. Approximate local region analysis is exploratory only; exact hosted YuNet gate is authoritative.
- AI-LIGHT-006 RESOLVED: exact development SHA d92b6540f1dcf92d4dac88cc486bbe3939f0e00f, run https://github.com/villartadh/Rush-ID-App/actions/runs/46556716438, Linux/Windows PASS, eight YuNet observations and eight expected classifications, reference stable, cleanup PASS. Mixed rim coverage 0.40 vs reference 0.06. Next: exact v0.13.6 source candidate, Windows hosted regression then physical/native acceptance.
- Main branch protection endpoint reported not protected; no settings changed. No physical UAT or release acceptance claimed.

## Historical handoff records

# Handoff Instructions - v0.12.121

Treat v0.12.119 as the accepted/protected baseline and v0.12.120 as rejected immutable evidence. Continue only from the v0.12.121 Source Candidate. Do not redesign the proven App Status UI; this candidate repairs only hidden-state automation action support.

# v0.12.120 Handoff Instructions

Treat v0.12.119 as immutable accepted baseline. v0.12.120 changes only App Status presentation (`src/index.html`, `src/ui.css`, `src/diagnostics/monitor.js`). Do not modify photo, AI, History/Reprint, Settings/Admin, layout, raster, print, or printer-handoff logic in this release.

## v0.12.119 — One-Click Live Behavior Contract Version-Independence Hotfix

Engineering candidate cloned from rejected v0.12.118 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.118 scaling passed at 100/125/150 with all four fixtures clean, but One-Click REGRESSION failed because two live product-behavior tests pinned package version 0.12.117. v0.12.119 changes release-control/test-harness wiring only: History/Reprint and Settings/Admin live behavior contracts are package-version independent, while release version/title checks remain dedicated metadata tests. Production bytes are carried forward unchanged. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); full historical regression PASS 152/152. Windows One-Click and exact-package display scaling acceptance are pending.

## v0.12.118 — One-Click Live-Baseline Registry Rollover Hotfix

Engineering candidate cloned from rejected v0.12.117 while preserving **ACCEPTED v0.12.116** as the immutable baseline. v0.12.117 Windows display scaling passed at 100/125/150%, including the new History/Reprint fixture, but One-Click REGRESSION failed because three live registry entries still executed v0.12.116 tests pinned to accepted baseline v0.12.115. v0.12.118 changes release-control/test-harness wiring only; the v0.12.117 History/Reprint product UI bytes are carried forward unchanged. Exactly three production paths remain authorized relative to v0.12.116: `src/index.html`, `src/ui.css`, and `src/renderer.js`. Local engineering gates: targeted PASS; pilot preflight PASS with 0 required failures + 5 expected advisories; protected source PASS (60 unchanged + exactly 3 carried-forward UI files); historical regression PASS 151/151. Windows One-Click and exact-package display scaling acceptance are pending.

# Handoff Instructions - v0.12.117

Use the v0.12.117 Source Candidate as the authoritative editable package. v0.12.115 is accepted and immutable. The v0.12.117 scope is Settings/Admin density and operator hierarchy with only `src/index.html`, `src/ui.css`, and `src/renderer.js` authorized as production changes. Do not promote without exact packaged Windows One-Click and 100/125/150 scaling evidence.
