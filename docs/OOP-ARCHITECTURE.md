# v0.11.3 OOP Architecture Migration

## Goal

v0.11.2 introduced a domain-oriented object-oriented architecture. v0.11.3 extends those boundaries into application services for history, photo retention, privacy, administrator security, photo processing and layout, without changing the operator workflow.

## Layers

```text
UI / Renderer
      |
      v
Application Services
      |
      +------------------+
      |                  |
      v                  v
Domain Objects       Engines
      |                  |
      +---------+--------+
                |
                v
        Repositories / Infrastructure
```

### Domain
- `Customer` — customer identity and display behavior.
- `Photo` — source/processed image state.
- `IDTemplate` — physical ID dimensions and orientation.
- `Package` — package items, quantity, margin, gap, rotation policy.
- `Job` — aggregate containing customer, photos, package and print jobs.
- `PrintJob` — printable pages, copies and print lifecycle state.

### Services
- `CustomerService` — customer object creation/normalization.
- `JobService` — job creation and snapshot serialization.
- `PrintingService` — application-level print submission orchestration.

### Engines
- `PrintEngine` — physical print calculations and print-document generation. The existing pure printing contracts remain available for compatibility and are wrapped by the class.

### Repositories
- `PrinterProfileRepository` — persistence boundary for printer profiles.

### Infrastructure boundary
Electron-specific printing remains behind `PrintingService`. Renderer code should not directly call filesystem APIs, Windows printer APIs, or Electron privileged APIs.

## Compatibility strategy

This release is an incremental refactor. Existing functional modules and contracts are preserved while new domain/service classes are introduced. This prevents a large rewrite from destabilizing the already-tested workflow.

The follow-on migration keeps the existing storage formats and IPC contract while introducing application services for customer history, photo vault, privacy settings, administrator security, photo processing and layout. Store factories remain infrastructure adapters; the application layer now owns their use-case boundary. Layout's existing deterministic packer remains the compatibility implementation behind `LayoutEngine`.

```text
Renderer / IPC
      |
      v
RushIdApplication
  ├── CustomerHistoryService -> history store adapter
  ├── PhotoVaultService       -> encrypted vault adapter
  ├── PrivacyService          -> settings store adapter
  ├── AdminService            -> security store adapter
  ├── PhotoProcessingService -> face / segmentation engines
  └── LayoutService           -> LayoutEngine -> pure packer
```

This preserves the current persisted data and renderer API while moving subsystem orchestration behind injectable classes. The stores and mathematical layout function stay small compatibility adapters rather than being rewritten solely to use classes.

## v0.12.9 history and photo-vault services

`CustomerHistoryService` now validates customer/job records and IDs, normalizes search text and result limits, and exposes an explicit maintenance listing. `PhotoVaultService` validates IDs, the `source`/`processed` asset kinds, and non-empty binary payloads before repository calls. Main-process IPC handlers delegate through these services while retaining administrator checks and response handling. Retention cleanup uses the maintenance listing so its decision considers the full stored history rather than a search page. Encryption and filesystem writes remain in the repository adapters.

## Design rules

1. UI event handlers do not own business rules.
2. Domain objects contain domain state and invariants.
3. Services orchestrate use cases.
4. Engines perform deterministic technical calculations.
5. Repositories own persistence boundaries.
6. Electron APIs remain in infrastructure/application boundaries.
7. Legacy functional APIs remain temporarily for backward compatibility and regression safety.

## v0.12.56 renderer persistence coordinator

A focused `JobPersistenceCoordinator` now owns debounce/flush/cancel behavior for high-frequency customer metadata edits. This is an incremental separation step: renderer UI events update the in-memory job model immediately, while persistence timing is coordinated independently. Photo Vault content-state coalescing remains in the persistence boundary and preserves the existing encrypted storage service.
