# Rush ID Maker Local Development Control - v0.12.76

## Release purpose
v0.12.76 advances from accepted v0.12.75 into production update/backup readiness. The LDC must verify the backup service, trusted IPC/UI contract and scoped production changes while preserving prior housekeeping/launcher and frozen UI/print contracts.

## Required LDC behavior
- Candidate: v0.12.76.
- Accepted rollback baseline: v0.12.75.
- Production behavior reference: v0.12.69.
- Protected source verification: 0 failures; only the six authorized backup-readiness paths may differ from v0.12.75.
- Targeted Gate includes backup service, backup UI contract, v0.12.76 source-scope protection, and v0.12.76 LDC UI contract.
- Human acceptance explicitly includes Windows backup creation/validation and forbids uploading the private backup itself.
