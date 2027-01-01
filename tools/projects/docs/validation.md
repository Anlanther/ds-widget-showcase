# Project Validation

`tools/projects` validates the ownership and configuration records shared by the Nx workspace, local backend and widget generator.
It runs without executing widget remotes.

## Commands

```sh
npx nx run projects:check
npx nx run projects:sync-codeowners
npx nx run projects:test
npx nx run local-backend:test
```

`projects:check` validates all records and exits with a non-zero status on errors.
`projects:sync-codeowners` rewrites `.github/CODEOWNERS` after record, app or path changes.
`projects:test` runs the project registry, widget inventory, metadata, domain group, lifecycle, app category, launch gate and pilot measurement tests.

## Validated records

- Project records in `configuration/projects/<project-id>.json`, including domain IDs, maintainers, reviewers, environments, release approvers, structured `e2eSuites` entries, support runbooks and complete root spec coverage.
- Shared package records with package names, paths, maintainers, reviewers, supported consumers, compatibility windows, `consumerValidation` commands, `consumerSuites` specs and widget-kit coverage.
- `project:<id>` and `domain:<id>` ownership tags, grouped widget paths, registered domain widget groups, lifecycle record coverage and dispositions, and duplicate Nx project, widget type, container or port entries.
- Widget metadata capabilities, compatibility fields and known interop message wire values.
- The canonical app category registry in `configuration/app-categories.json` and reviewed app seeds under `configuration/apps/<slug>/app.json`.
- Generated `.github/CODEOWNERS`, including app folder entries derived from app `ownerProjectId` records.
- Launch gates in `configuration/launch-gates.json`, including required gate evidence, existing suites and releases, and explicit production onboarding approval.
- Pilot measurements in `configuration/measurements/pilot.json`, including timing budgets, request budgets and evidence file references.

## Module layout

Only `check-projects.mjs`, `project-registry.mjs`, `widget-inventory.mjs`, `domain-groups.mjs` and `pilot-measurements.mjs` stay at the package root as CLI entrypoints and stable public facades.
Internal modules and their tests live in focused subdirectories:

- `support/` contains workspace root resolution, JSON file reading, kebab-case checks and workspace file existence helpers.
- `domains/` contains the domain taxonomy and domain widget group registry validation.
- `ownership/` contains ownership tag checks, app ownership checks, team list validation and CODEOWNERS generation.
- `records/` contains project record validation, shared package validation and coverage, project registry loading, E2E suite catalog validation, app categories and app seeds.
- `launch/` contains launch gate loading, evidence validation and production onboarding rules.
- `pilot/` contains pilot measurement schema, timing budgets and catalogue startup request validation.
- `widgets/` contains widget inventory loading, project scanning, metadata reading and defaults, widget checks, lifecycle records and widget grouping.

## Related docs

See [app-categories.md](../../../configuration/docs/app-categories.md) for the app category registry schema, canonical labels, accent mapping and change procedure.
See [domain-ownership.md](../../../configuration/docs/domain-ownership.md) for the registry schema and review rules and [domain-taxonomy.md](../../../configuration/docs/domain-taxonomy.md) for the domain taxonomy.
See [widget-onboarding.md](../../../configuration/docs/widget-onboarding.md) for the onboarding sequence that runs these checks.
See [releases.md](../../releases/docs/releases.md) for release descriptor, pointer and catalogue compatibility validation.
See [launch-gates.md](../../../configuration/docs/launch-gates.md) for launch-gate policy and pilot measurements.
See [local-backend.md](../../local-backend/docs/local-backend.md) and [ADR 0008](../../../docs/adr/0008-project-ownership-widget-lifecycle-and-launch-gates.md) for release validation, ownership and project onboarding.
