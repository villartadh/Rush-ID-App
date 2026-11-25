# Rush ID Maker v0.12.76 - App Brief

**Release:** v0.12.76 - Backup & Update Readiness: Safe Backup + Validation  
**Accepted baseline:** v0.12.75  
**Frozen UI/print reference:** v0.12.69

## Problem
Before production update/restore work can be considered safe, the application needs a deterministic way to capture the local data it owns and prove that the captured files are complete and unmodified. The backup must not silently sweep caches, logs, models, or unrelated Electron profile data into the artifact.

## Scope
- Admin-protected local backup creation.
- Allowlisted managed data only: customer/job history, privacy/Admin state, encrypted photo vault, printer profiles, custom ID templates, package presets, workflow mode and last-layout preference.
- Per-file SHA-256 and size manifest.
- Immediate post-create integrity verification.
- Operator-selected backup destination and operator-selected validation folder.
- Explicit same-Windows-profile portability warning for OS-backed encrypted records.
- Restore remains disabled in this release.

## Protected contracts
No intentional change to photo processing, framing/Auto Frame, package/layout mathematics, 4x6/300-DPI print output, History/Reprint behavior, single-click LDC launch/focus, or existing privacy/Admin authorization semantics.

## Acceptance
Automated tests must cover Admin authorization, cancellation, allowlisting, hashes, tampering, unsafe manifest paths and source-scope protection. Windows acceptance must create and validate one disposable backup, then confirm the primary app workflow remains operational. Private backup contents must not be uploaded as support evidence.
