# Rush ID Maker source ownership (v0.12.74)

This tree is organized by responsibility. Legacy top-level compatibility shims are retained temporarily so historical tests/imports remain stable. New code must use canonical paths.

- `application/` — application composition/orchestration (`RushIdApplication`).
- `core/` — workflow/session/state primitives.
- `domain/` — domain entities and domain stores/registries.
- `services/` — application services/use cases.
- `repositories/` — repository abstractions and application-facing repositories.
- `infrastructure/persistence/` — OS/local persistence implementations (admin, privacy, history, photo vault).
- `engines/`, `layout/`, `photo/`, `printing/` — deterministic production engines and imaging/output logic.
- `diagnostics/`, `security/` — cross-cutting diagnostics and trust controls.
- `ui/` — modular UI helpers.
- `main.js`, `preload.js`, `renderer.js`, `index.html`, CSS — accepted Electron/UI entry surfaces; deliberately not relocated in this housekeeping release.

Compatibility shims currently retained at `src/application.js`, `src/admin-store.js`, `src/job-history-store.js`, `src/photo-vault-store.js`, and `src/privacy-store.js`. Remove them only in a separately scoped release after all historical consumers have migrated.
