# Rush ID Maker Repository Structure — v0.12.74

## Purpose
Housekeeping release that establishes clear ownership without redesigning accepted production behavior.

```text
rush-id-maker/
├─ src/                         # production application
│  ├─ application/             # composition/orchestration
│  ├─ core/                    # state/workflow primitives
│  ├─ domain/                  # domain objects/registries
│  ├─ services/                # use cases/application services
│  ├─ repositories/            # repository abstractions
│  ├─ infrastructure/
│  │  └─ persistence/          # local/OS persistence implementations
│  ├─ engines/ layout/ photo/ printing/
│  ├─ diagnostics/ security/ ui/
│  └─ Electron/UI entry surfaces
├─ tests/                       # automated/historical regression
├─ tools/
│  └─ ldc/                     # Local Development Control and evidence system
├─ docs/
│  ├─ architecture/            # architecture/ownership records
│  ├─ acceptance/              # acceptance plans/records
│  ├─ releases/                # current release engineering notes
│  └─ history/                 # immutable historical records by category
├─ START-RUSH-ID-MAKER.bat      # one-click Windows launcher
├─ package.json / package-lock.json
└─ canonical current project records at root
```

## Rules
1. New persistence implementations belong in `src/infrastructure/persistence/`; old root-level store modules are compatibility shims only.
2. Application composition belongs in `src/application/`; `src/application.js` is a temporary compatibility shim.
3. Accepted Electron/UI entry surfaces are not relocated during v0.12.74.
4. Historical release records belong under `docs/history/`, not the repository root.
5. Runtime dependencies, `.ldc/`, `.face-engine/`, generated outputs, user data, and release ZIPs are excluded from clean source archives.
6. A later release may remove compatibility shims only after all historical imports/tests are migrated.
