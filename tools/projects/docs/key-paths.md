# Projects Key Paths

This document lists the key files, modules, tests, configuration records, and docs for project and ownership validation.
Validation behavior, records, module layout, and commands live in [validation.md](./validation.md).

## projects

`projects` is the project registry and ownership validation tooling in `tools/projects`.
It validates the project registry, shared package maintainer records, ownership tags, widget inventory and capability metadata, the canonical app category registry and configured app seeds, launch gates, pilot measurements and generated `.github/CODEOWNERS`.
`npx nx run projects:check` validates all records without writing, `npx nx run projects:sync-codeowners` regenerates `.github/CODEOWNERS`, and `npx nx run projects:test` runs the registry, inventory, widget metadata, launch gate and pilot measurement tests.
See [domain-ownership.md](../../../configuration/docs/domain-ownership.md) and [launch-gates.md](../../../configuration/docs/launch-gates.md).

Key paths:

- `tools/projects/check-projects.mjs` - validation entry point, error aggregation and CODEOWNERS write flag.
- `tools/projects/project-registry.mjs`, `widget-inventory.mjs`, `domain-groups.mjs` and `pilot-measurements.mjs` - stable public facades over the internal modules.
- `tools/projects/support/workspace.mjs` - workspace root, JSON reading, kebab-case and file existence helpers.
- `tools/projects/domains/domain-groups.mjs` - domain taxonomy and domain widget group validation.
- `tools/projects/ownership/ownership.mjs` - ownership tags, app ownership, team validation and CODEOWNERS generation.
- `tools/projects/records/project-registry.mjs` and `records/project-validation.mjs` - registry loading, suite catalog validation, project and shared package validation and widget-kit coverage.
- `tools/projects/records/app-categories.mjs` and `records/app-seeds.mjs` - canonical app category registry and app seed loading and validation.
- `tools/projects/launch/launch-gates.mjs` and `launch/launch-rules.mjs` - launch gate loading and pure gate, evidence and production onboarding rules.
- `tools/projects/pilot/pilot-measurements.mjs` - pilot measurement schema, timing budgets, startup request budgets and loading.
- `tools/projects/widgets/widget-inventory.mjs`, `widgets/widget-inventory-scan.mjs`, `widgets/widget-metadata.mjs` and `widgets/widget-metadata-readers.mjs` - grouped inventory loading, project scanning, metadata reading, defaults and interop wire-value collection.
- `tools/projects/widgets/widget-checks.mjs` and `widgets/widget-lifecycle.mjs` - widget metadata checks and lifecycle record validation.
- `tools/projects/project.json` - `check`, `sync-codeowners` and `test` targets.
- `configuration/projects/` - one reviewed ownership record per project including shared package records.
- `configuration/launch-gates.json` and `configuration/measurements/pilot.json` - reviewed launch gates, pilot evidence and measurement baseline.
- `configuration/app-categories.json` and `configuration/docs/app-categories.md` - canonical category registry, accent mapping and change procedure.
- `configuration/docs/domain-ownership.md`, `domain-taxonomy.md` and `domain-onboarding.md` - ownership records, taxonomy and onboarding rules.
- `configuration/docs/launch-gates.md` - launch-gate policy, pilot measurements and review responsibilities.
