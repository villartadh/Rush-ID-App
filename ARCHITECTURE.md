# Architecture - v0.12.98

Production scope is limited to `src/renderer.js`.

Historical Job (read-only `sourceJobId`) -> Reprint Working Job (new `activeJobId`) -> Step 3 Frame & Package -> Step 4 Print -> active reprint record with `snapshot.reprint.sourceJobId` linkage.

All mutable persistence resolves the active working job ID. `REPRINT_SOURCE_MUTATION_BLOCKED` stops a malformed reprint context from using the source historical identity. Accepted v0.12.97 layout, print, photo, storage, privacy/admin, and Electron security modules remain byte-identical.
