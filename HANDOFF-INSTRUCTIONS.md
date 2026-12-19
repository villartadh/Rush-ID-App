# Windows per-user pilot installer and compatible rollback

[Runtime setup 955e3be](https://github.com/villartadh/Rush-ID-App/actions/runs/50444964507) passed seven jobs after one transient 100% display probe failure. New candidate embeds the verified ZIP in an unsigned engineering setup EXE. Install folders are under %LOCALAPPDATA%\\RushID-Pilots by commit prefix. Close all instances before switching. The shared pilot database stays separate from accepted v0.13.6. Only switch between compatible pilot schemas. Preserve backups before an upgrade. Never overwrite a live database.

Local synthetic packaging passed 22 tests. CI builds the prior f6c2562 payload from pinned source using the same runtime inputs, seeds synthetic transactions, installs the candidate, checks duplicate refusal, database hash and installed bytes, then runs current → prior → current. This exercises compatible app switching only. Clean Windows with missing runtimes, interactive dialogs, physical and operator acceptance remain open. No production release.

# Windows photo prerequisite setup • 2026-12-19 Manila

Photo order draft f6c25625154b4a86a107cc21b06b1b88256e0a3f passed [candidate 44](https://github.com/villartadh/Rush-ID-App/actions/runs/50440263121) and [development 45](https://github.com/villartadh/Rush-ID-App/actions/runs/50440863519), seven jobs each. The installer prompt is limited to the packaged Windows primary instance when the probe detects missing Visual C++ libraries. Skip is the default. Start setup uses the exact x64 WinGet package interactively, then rechecks actual imports. Manual Microsoft guidance remains available. Local 12 runtime and 21 packaging tests passed with synthetic failure paths. A hosted machine with prerequisites already present does not prove installation on a fresh Windows system. Keep clean Windows setup, operator acceptance, installer retention and rollback open. No production promotion.

# Step 4 to Business order draft • 2026-12-19 Manila

Parent 29037341c524f9e667e932bd7997af4165fed942 [repair run 43](https://github.com/villartadh/Rush-ID-App/actions/runs/50440101425) passed both foundation jobs. Check all seven jobs on parent and candidate before integration. In an unlocked integrated workspace, enter a new order ID, select a per-sheet service and use Step 4 sheet count. This imports the total number of 4×6 layout sheets, excluding printer copies. Verify the quantity and choose Create order explicitly. No photos, paths, vault IDs or automatic charges cross into Business. No persistent photo link. Local sheet and standalone adapter tests 14/14 passed. Hosted EXE workflow and operator proof remain separate. See issue #2 for outstanding acceptance.

# Business pilot recovery • 2026-12-19 Manila

[Run 42](https://github.com/villartadh/Rush-ID-App/actions/runs/50168468159) at f7a912132bfba384f5e40ad721ec1684ca95720e failed both source comparisons on the added snapshot preface. Repair 1 restores the exact accepted snapshot and preserves the preface here. No CI exclusions changed. Last green [run 41](https://github.com/villartadh/Rush-ID-App/actions/runs/49938776953). Verify the repair before integrating photo-to-order work.

# Current continuation — 2026-12-18

This section supersedes the historical candidate status below; historical release records are retained unchanged.

- v0.12.121 remains immutable; v0.13.5 was not promoted. v0.13.6 was owner-authorized and published at aa83823d538a0181d9f05f205c6d2f6f6c5f8968. See [acceptance issue #1](https://github.com/villartadh/Rush-ID-App/issues/1) for exact CI, native scaling and owner-attestation provenance. Human evidence was not independently inspected.
- Active Business Layer source checkpoint: e2f25dd43b09a9857ba6cca89986e99eed84530d. [Issue #2](https://github.com/villartadh/Rush-ID-App/issues/2) is the live acceptance queue (4/7 exit criteria complete). Standalone EXE and Step 4 PNG export engineering evidence already exist; do not rebuild unchanged candidates merely to repeat proof.
- Next: photo-to-order handoff engineering verification, then clean Windows prerequisite/setup, native dialogs, retention and rollback. Operator and applicable physical print acceptance remain open. No production promotion of v0.14 is authorized by existing engineering results.
- Root package and lockfile remain v0.13.6; generated Business pilot is v0.14.0. Keep LDC separate, preserve accepted source and data, use synthetic fixtures only in public evidence.

---

# Business pilot • Step 4 sheet export • 2026-12-17 Manila

- Last integrated [339b996](https://github.com/villartadh/Rush-ID-App/commit/339b9968e19af31bf50a9f93ce15a3ca006202ae) passed [candidate](https://github.com/villartadh/Rush-ID-App/actions/runs/49932552953) and [development](https://github.com/villartadh/Rush-ID-App/actions/runs/49933572190) 7/7. The model rate limit incident is resolved. [Issue #2](https://github.com/villartadh/Rush-ID-App/issues/2) holds standalone build evidence, 4 of 7 criteria. Accepted v0.13.6 and root package identities remain frozen.
- On candidate/v0.14.0-sheet-export, use Business → Save current 4×6 sheet as PNG from the photo window at Step 4. Only the displayed sheet is exported. Confirm the private copy, choose a new PNG name and repeat for additional sheets. The export is outside vault retention. No new IPC, printer submission, job mutation or source renderer edits.
- Local checks passed 70 Node and 21 packaging tests. Verify exact GitHub run before integration. The standalone test drives the packaged menu with automated dialogs on a synthetic reprint and checks the file's pixel stream and physical density alongside the existing PDF and history checks. Distinguish hosted proof from actual operator acceptance.
- Next work includes photo-to-order handoff, prerequisite installation, fresh Windows without developer tools, installer retention and rollback. Keep operator, hardware and release approvals separate. Preserve the single hourly writer. Record final SHA and run in issue #2.

---

# Windows prerequisites and model acquisition — 2026-12-17, Manila

- Integrated [c7c014c](https://github.com/villartadh/Rush-ID-App/commit/c7c014c7e470ad52364bec11c193588be5f264aa) after [7/7 candidate jobs](https://github.com/villartadh/Rush-ID-App/actions/runs/49930456860). The two historical lanes passed 3 + 363. Pilot scaling passed at 100/125/150 with restore. The packaged EXE passed the reviewed 4×6 PDF, 42 steps, 7 YuNet cases with a repeat, default pilot ledger, replay, refund, recovery and retention after isolated accepted-source launch. [Candidate ZIP](https://github.com/villartadh/Rush-ID-App/actions/runs/49930456860/artifacts/17061690034) inner SHA-256 38e2b60130d312b4f208634b6a811265419609fc21b68ca2c340fc89f2134583, 1,457 verified payload files.
- [Development integration job](https://github.com/villartadh/Rush-ID-App/actions/runs/49931891387/job/153897354678) failed during model acquisition with HTTP 429. No rerun. The candidate/v0.14.0-windows-prerequisites branch uses OpenCV Zoo revision 48b10fa5 first, original mirror once on transport failure, same SHA-256 across all three Windows jobs. Wrong bytes stop immediately.
- Inspection of 61 native files found ONNX imports MSVCP140.dll and MSVCP140_1.dll from outside the ZIP. Declare the x64 Visual C++ runtime prerequisite, check real imports at packaged startup and keep backups reachable when photo support needs repair. Never assume a hosted runner proves a clean machine. Local tests passed 20 packaging, 65 Node and 18 simulated model acquisition cases.
- Verify the new branch run and issue #2 before integration. Next validate automatic prerequisite setup or a licensed offline deployment, fresh Windows without developer tools, operator photo-to-order and file export, persistence and full install rollback. Keep physical Epson acceptance separate. No promotion, protected source edits or schedule changes.

---

# Active queue — 2026-12-17, Manila

- [Standalone parent 8907e1a](https://github.com/villartadh/Rush-ID-App/commit/8907e1ae8541867a9a460f963c544604e6e6343d) completed [7/7 jobs](https://github.com/villartadh/Rush-ID-App/actions/runs/49700200014), including 366/366 historical commands on the two required lanes. Saved Windows ZIP SHA-256 `add3a96c1c5ef72a283c6cc5a40cedb5b4303dfb74f6c30c2b4fcec1e78031eb` matched its embedded source identity and 2,705 payload hashes. The ZIP contained 579 dependency test files, extra venv launchers and wheel utilities. Supersede it for clean distribution testing.
- Candidate branch `candidate/v0.14.0-standalone-windows` removes those extras, checks the exact extracted inventory outside the checkout, and runs the production photo plans against the EXE via an external harness. Preserve both calibration and reviewed-sheet 4×6 PDF evidence. The default-profile ledger gate covers synthetic partial payment/replay, settlement, refund, report, separate recovery and relaunch after switching to isolated accepted source. The reference release, protected src, LDC and original assertions remain immutable.
- Local checks passed 19 packaging and 56 Node tests including 4 adapter tests. Follow issue #2 and the exact branch run for Windows results. Only advance if all required jobs pass. Hosted Windows has development tools installed. The restricted child PATH, automated PDF proof and isolated source switch do not establish clean-machine, user-facing file export, full installer rollback, photo-to-order handoff, operator or physical acceptance. Keep all pending acceptance work separate and retain the original schedule.

---

# Active standalone Windows candidate — 2026-12-16

- Source checkpoint: development/business-layer `835c140b840f6b91b069106abd8f436a7e9815a6`; [run 47999531450](https://github.com/villartadh/Rush-ID-App/actions/runs/47999531450) passed 6/6, 366/366 historical commands (3 immutable accepted v0.13.6 identities + 363 generated v0.14.0 candidate commands). Issue #2 records scoped worklist engineering proof; operator, standalone and physical print acceptance remain separate.
- Isolated branch `candidate/v0.14.0-standalone-windows`: build from the exact generated engineering ZIP; retain root package/lock at 0.13.6. New assembler verifies pilot identity and manifest, bundles locked Electron x64 and relocated Python 3.11 vision runtime with both pinned model checksums, excludes LDC, test fixtures and developer dependencies, produces a checksummed ZIP containing a runnable EXE with its required sidecar files. This is NOT a single-file installer. It does not modify any accepted installation or user profile.
- Local assembly tests: 13/13 synthetic PASS; source syntax checks and workflow parsing PASS. Native Windows job must actually build, extract, load both models and launch the exact EXE using a restricted PATH and new synthetic profile, exercise authenticated Business catalog and verify persistence after restart. Existing required historical/candidate gates continue unchanged in scope. No native acceptance claimed from local tests.
- Next: observe exact candidate CI. If green, verify artifact identity and checksums, then implement/execute a clean Windows account without developer tools (normal default profile, full Business workflow, actual Step 2 AI, exact 4x6 300 DPI file export, retention, backup/recovery and rollback; physical Epson L11050 check separate when applicable). No production promotion or owner acceptance inferred from hosted smoke. Preserve accepted release `aa83823d538a0181d9f05f205c6d2f6f6c5f8968` and prior rollback. Existing hourly automation unchanged.

---

# Active queue — 2026-12-08

Restore four immutable historical documents to exact accepted blobs after CI 47477071021 rejected documentation-only changes. Current candidate must pass unchanged protected diff and all applicable CI jobs before integration. Historical native scaling and One-Click evidence below applies only to its recorded commits. Reconcile release publication and exact candidate artifacts; then installer, upgrade/recovery, security and usability. No repeated owner physical acceptance absent print-contract changes. The December 5 notes below are retained for traceability; historical references to HANDOFF_SNAPSHOT.md as active queue are superseded by this file.

### Recovered December 5 update: HANDOFF_SNAPSHOT.md

# Active handoff — 2026-12-05

This section supersedes the historical candidate instructions below; retain them as history, not as the active queue.

- Owner direction (2026-12-02): visual review, seven representative AI cases and physical 4×6 output accepted; v0.13.6 promotion and Business Layer development authorized. Do not repeat owner acceptance without a relevant contract change. Preserve immutable v0.12.121 and v0.13.5 history. The v0.13.6 tag resolves to a package declaring 0.13.6; exact promotion evidence still needs reconciliation with the historical dossier, which says NOT PROMOTED.
- Business engineering checkpoint: [0f341dc1](https://github.com/villartadh/Rush-ID-App/commit/0f341dc115aefe0d69b29869627f443b8ad07561), [push CI 47046150929](https://github.com/villartadh/Rush-ID-App/actions/runs/47046150929) completed successfully. This is not production acceptance. Root package remains 0.13.6; do not change historical identity assertions blindly.
- Active queue: reconcile exact candidate regression lanes and native One-Click/HWND/WGC 100/125/150 evidence; reconcile release dossier/tag identity; complete Business integration, installer, recovery, security and usability gates. Read current branch head before implementation. Do not restart Phase 1 or rerun unchanged historical failures.
- Keep repository public, private photos and credentials out of commits, preserve user data and protected workflow/print contracts. No production promotion without applicable evidence.

---

### Recovered December 5 update: KNOWN-ISSUES.md

## Active issues — 2026-12-05

Historical candidate issues below are retained for traceability, not automatic reopening. Owner accepted visual, seven-photo and physical output review on 2026-12-02. Open release blockers: exact v0.13.6 promotion evidence versus historical dossier; exact candidate native HWND/WGC 100/125/150 evidence; Business integration and installer/recovery/security/usability acceptance. Six successful jobs in [CI 47046150929](https://github.com/villartadh/Rush-ID-App/actions/runs/47046150929) do not independently establish those gates. See HANDOFF_SNAPSHOT.md for active queue.

---

### Recovered December 5 update: ROADMAP.md

## Active roadmap — 2026-12-05

Owner authorization on 2026-12-02 supersedes the historical Business deferral below: Phase 1 visual, representative photo and physical output review accepted; v0.13.6 promotion authorized, exact release evidence reconciliation still open. Business v0.14.0 engineering pilot includes authenticated searchable order worklist; [CI 47046150929](https://github.com/villartadh/Rush-ID-App/actions/runs/47046150929) has six successful jobs. This is not production acceptance. Follow the active queue in HANDOFF_SNAPSHOT.md: exact native evidence, Business integration, installer, recovery, security and usability. Preserve deferred AI phases as separate scope; do not restart accepted owner checks without a contract change.

---

### Recovered December 5 update: TESTING.md

## Active acceptance matrix — 2026-12-05

Use exact candidate SHA for new evidence. Historical identity assertions remain pinned to accepted aa83823d538a0181d9f05f205c6d2f6f6c5f8968; candidate regression and runtime/package gates use the actual candidate. [CI 47046150929](https://github.com/villartadh/Rush-ID-App/actions/runs/47046150929) reports six successful jobs; detailed counts and native acceptance require artifact verification. Require actual Step 2 YuNet statuses READY, REVIEW, REVIEW, REVIEW, REVIEW, READY, REVIEW, standard One-Click, exact HWND/WGC 100/125/150 with original scale restoration, protected source and sanitized evidence. Owner visual/seven-photo/physical output acceptance recorded 2026-12-02; repeat physical Epson proof only for changed print contracts. Installer fresh install, upgrade/data preservation, rollback/recovery and security/usability remain production gates. Historical instructions below are retained, not active queue; see HANDOFF_SNAPSHOT.md.

---

---

# Current handoff — Business Layer / USDM v1.2

- Accepted v0.13.6: aa83823d538a0181d9f05f205c6d2f6f6c5f8968; [release and immutable source tag](https://github.com/villartadh/Rush-ID-App/releases/tag/v0.13.6), accepted/v0.13.6. Archive SHA256 d4494afe0b27a6c2b76d548dc7b2048917ebb0ac9ccbb309a3f8f5d84f84bbdb. Owner attested all three human gates and authorized promotion; [acceptance](https://github.com/villartadh/Rush-ID-App/issues/1), [publication verification](https://github.com/villartadh/Rush-ID-App/actions/runs/46588878325). v0.12.121 rollback preserved; main unrelated history, unchanged.
- Active development: development/business-layer. Prior catalog/order foundation verified at 592146706d2c8b08de8392ba60894212db974685 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46591841495)). Current slice: isolated node:sqlite business store, schema identity/version guard, transactional catalog/order mutations, immutable historical pricing, payment ledger with exact idempotency, partial balances, overpayment/closed order rejection, paid cancellation blocked until refund flow, unpaid completion blocked. No real payment processing, sensitive customer data, UI or app runtime integration. Local 25/25 business tests passed. Hosted Linux/Windows gate verifies accepted application diff and business tests. Next: receipt and reporting projections, refund design, database backup/recovery and app integration with full engineering gates.
- Verified payment ledger checkpoint: 0baf174b53254749fd28cb69498b1ee28bf818f5 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46593799192)), Linux/Windows PASS and exact accepted application diff PASS. New slice: stable per-payment internal acknowledgments, UTC half-open reporting windows, separate collections and completed sales, historical service aggregation, overflow guard, completion chronology repair. Local 30/30 PASS; hosted matrix pending. Acknowledgments are not tax invoices; no actual payment processing or UI integration. Next: refunds with immutable reversal ledger, backup/recovery, application integration and full gates.
- Verified reporting checkpoint: f7f035de6960b8ef5a3bc1174318c69705caff10 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46651049483)), Windows/Linux PASS. New slice: schema v1-to-v2 transaction migration; append-only per-payment refund records, exact idempotency, per-payment caps, cancellation only after net paid zero, no further payments or ready transition once refunded, cancellation chronology and independent refund reporting with signed net collections. Scope: pending/in-progress cancellation only, not completed/ready orders or actual money movement. Local 37/37 PASS; hosted pending. Next: verified backup and isolated recovery, then secure application integration and full gates.
- Verified refund checkpoint: eee26e0414105889851a2825773f7da4bd6a6d71 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46666180209)), Windows/Linux PASS. New slice: consistent live SQLite VACUUM INTO snapshot, SHA-256/size/schema/count manifest, read-only integrity and foreign-key checks, atomic no-overwrite publication, isolated recovery with exact-byte verification, stale destination sidecar rejection. Local 43/43 PASS; hosted pending. Backups are plaintext local files; retain manifest separately in trusted storage, no public data. Existing live data is never overwritten; production cutover requires shutdown, approval and transaction reconciliation. Next: secure application integration, full regression and acceptance.
- Verified backup checkpoint: a28dc53fcbd49d0c65464b8fb0c946a05e3efb05 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46750371552)), Linux/Windows PASS. New slice: standalone Electron Business workspace with isolated pilot profile, accepted OS-backed admin PIN module, sandboxed preload, exact main-frame IPC identity and closed operation allowlist; catalog and order/payment/progression UI. Local 46/46 PASS. Hosted Windows actual Electron gate and matrix pending. No normal photo application integration, receipt/refund/report/backup UI, real money movement or release promotion. Next: reconcile hosted gate, add remaining business UI and then versioned application integration with full regression and acceptance.
- Verified standalone desktop checkpoint: 73e502aaed16ca6f6765b6c09329f90bcd35cdf8 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46751629053)), all three applicable jobs PASS. New slice: selected-order ledger and internal acknowledgments, explicitly confirmed cancellation refunds with transactional order identity guard, order cancellation, daily Philippine-time collections and completed sales report, sensitive display clearing on lock/expiry. Local 48/48 PASS; hosted matrix and extended Electron gate pending. No real payment processing or tax invoice. Next: backup/recovery UI (isolated recovery only), then versioned application integration with full regression.
- Verified transaction/report desktop checkpoint: 2faf2e4970e98e4f9a5e3987d51dedf299803f33 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46754462118)), all three jobs PASS. New slice: admin-only managed local backup list/create/verify/recover; UUID-scoped files, manifest-last publication, no renderer paths, explicit separate-copy confirmation, verified recovery never changes live data. Local 49/49 PASS; hosted matrix and Electron gate pending. Local plaintext snapshots require secure separate storage; no live cutover or external import UI. Next: versioned integration candidate with main app launcher and full LDC engineering and acceptance gates.
- Verified backup UI checkpoint: 3eeb7dbdd044db573823ddedbae19aeff3ac17eb ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46759212416)), all three jobs PASS. New slice: shared sandboxed Business window controller; opt-in integration launcher with native Business menu, separate business workspace under isolated integration profile, separate admin token and data, close/reopen persistence; no normal package launcher or src changes. Local 49/49 PASS. Hosted standalone and integrated runtime gates, exact immutable photo baseline full regression and source integrity pending. This is NOT a versioned release or exact integrated release package. Next: reconcile gates, prepare versioned release candidate with package metadata, protected contracts and LDC acceptance.
- Canonical USDM: see AGENTS.md. No customer data in public GitHub, no promotion without exact package evidence and authorization.

- Verified opt-in integration checkpoint: 7964081eaab4407032709effd14a6cc796911f59 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46759851775)), all five jobs PASS. New engineering-only v0.14.0 pilot archive builder uses exact committed bytes, isolated package metadata and dependency-lock identity, manifest and ZIP integrity, and a hosted extracted-package normal-launcher test. Local synthetic packaging and 49 business tests PASS. Exact hosted package test pending; historical v0.13.6 LDC version remains unchanged. Not a release or production promotion. Next: reconcile actual archive gate and roll over LDC/release metadata, then exact-candidate acceptance.

- Verified packaged pilot checkpoint: d35ffaceee0e053483133a66f66ec3e43f4fcf6e ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46887357399)), all six jobs PASS, including extracted package normal launcher. New slice generates separate v0.14.0 standard and AI automation plans in the candidate ZIP, preserving historical plans and every behavior assertion except exact version/title rollover and expanded stale-release guard. Local plan conversion and gate syntax PASS (42 standard and 3 AI orchestration steps retained). Hosted candidate photo/PDF and pinned YuNet gates pending. Full native LDC One-Click and scaling still pending; not promoted.

- Verified exact-package photo/AI checkpoint: fece96e8bdfb20f9655040e260379e0a5d7bd757 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46889424726)), all six jobs PASS. New slice reuses the previously verified native WinApp/UIA/WGC scaling route on the exact extracted v0.14.0 package; 100/125/150% probes, real gate, exact release identity and original-scale restoration required. Missing native capability is a blocking nonzero result, not a pass. Hosted native scaling pending; full One-Click versioned registry and exact candidate integrity regression still pending. No production promotion.

- Verified native scaling checkpoint: 9e3acd3764a02a8b4345aaf3afbe214e0b80b3df ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46891992007)), all six jobs PASS including exact packaged 100/125/150% and restoration. New slice creates candidate-specific One-Click registry with 52 carried-forward commands (one identity-only AI test rollover) plus independent package manifest/protected-source test; preserves historical files and new versioned LDC UI contract. Hosted One-Click must execute all 103 commands and six phases, 42 live steps/PDF proof and retain PENDING HUMAN. Local registry conversion and syntax PASS; exact native One-Click and full candidate regression pending; historical version-bound regressions may require explicit evidence-preserving rollover. No production promotion.

- Verified native One-Click checkpoint: a597b1ad2813e6ad24409b8a1cc2298614ffa870 ([CI](https://github.com/villartadh/Rush-ID-App/actions/runs/46893683181)), all six jobs PASS, including 103/103 native One-Click commands, six phases, 42 steps, PDF, package integrity and DPI restoration. Next slice runs every historical command (366 across 160 groups, including repeats) directly against the exact extracted v0.14.0 tree, reporting all failures instead of stopping at the first group. Original immutable baseline gates remain unchanged. Exact candidate full regression is pending; failures block archive publication until investigated, with a sanitized diagnostic report retained. No promotion.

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

