# Projects Key Paths

This document lists the key files, modules, tests, configuration records, and docs for project and ownership validation.
Validation behavior, records, module layout, and commands live in [validation.md](./validation.md).

## projects

`projects` is the project registry and ownership validation tooling in `tools/projects`.
It validates the project registry, shared package maintainer records, ownership tags, widget inventory and capability metadata, the canonical app category registry and configured app seeds, shared composition fixtures, launch gates, pilot measurements and generated `.github/CODEOWNERS`.
The shared widget inventory requires grouped widget roots, rejects unregistered groups and duplicate Nx project, widget type, container or port IDs, and checks domain folders against ownership tags.
`npx nx run projects:check` validates all records without writing, `npx nx run projects:sync-codeowners` regenerates `.github/CODEOWNERS`, and `npx nx run projects:test` runs the registry, inventory and widget metadata, versioned composition export, launch gate and pilot measurement tests.
See [domain-ownership.md](../../../configuration/docs/domain-ownership.md) and [launch-gates.md](../../../configuration/docs/launch-gates.md).

Key paths:

- `tools/projects/check-projects.mjs` - validation entry point, error aggregation, and CODEOWNERS write flag.
- `tools/projects/ownership/ownership-checks.mjs` and `tools/projects/widgets/widget-metadata-checks.mjs` and `tools/projects/composition/composition-checks.mjs` - focused validation modules used by the entry point.
- `tools/projects/project-registry.mjs` plus `tools/projects/records/project-record-validation.mjs`, `records/shared-package-validation.mjs` and `tools/projects/ownership/team-validation.mjs` and `ownership/codeowners.mjs` - registry reading, registry membership checks, record and shared-package validation, and CODEOWNERS generation.
- `tools/projects/widget-inventory.mjs` plus `tools/projects/widgets/widget-inventory-scan.mjs`, `widgets/widget-metadata.mjs`, `widgets/widget-metadata-readers.mjs`, `widgets/widget-metadata-rules.mjs`, `widgets/widget-config-readers.mjs` and `widgets/interop-wire-values.mjs` - grouped inventory facade, scanning, metadata constants loader, AST literal readers, metadata literal rules and defaults, config readers and message wire-value collection.
- `tools/projects/records/app-categories.mjs` - canonical app category registry loading, validation and label resolution.
- `tools/projects/records/app-seeds.mjs` - configured app seed loading and validation using canonical categories.
- `tools/projects/composition/composition.mjs`, `composition/composition-workspace-validation.mjs`, `composition/composition-placement-validation.mjs` and `composition/composition-link-validation.mjs` - shared composition definition validation orchestration and workspace, placement and link validators.
- `tools/projects/widgets/widget-grouping.mjs` - widget type to domain and widget group metadata from the widget and domain group inventories for catalogue snapshots and backend reports.
- `tools/projects/composition/composition-export.mjs` and `composition-export.test.mjs` - versioned composition export creation and validation plus canonical content comparison for idempotent imports.
- `tools/projects/launch/launch-gates.mjs` plus `launch/launch-gate-rules.mjs`, `launch/launch-evidence-rules.mjs` and `launch/production-onboarding-rules.mjs` - launch-gate facade and loader over gate declaration, pilot evidence and production onboarding rules.
- `tools/projects/launch/launch-gates.test.mjs`, `launch-gate-rules.test.mjs`, `launch-evidence-rules.test.mjs` and `production-onboarding-rules.test.mjs` - launch-gate loader, facade and pure rule tests.
- `tools/projects/records/release-paths.mjs` - shared workspace file and release descriptor existence checks.
- `tools/projects/pilot-measurements.mjs` plus `tools/projects/pilot/pilot-schema.mjs`, `pilot/cross-domain-reuse.mjs`, `pilot/pilot-timed-metrics.mjs` and `pilot/pilot-startup-metrics.mjs` - facade and loader over record schema, cross-domain reuse computation, timing budgets and startup request validation.
- `tools/projects/pilot-measurements.test.mjs`, `tools/projects/pilot/cross-domain-reuse.test.mjs` and `tools/projects/records/release-paths.test.mjs` - pilot measurement tests and focused rule helper tests.
- `tools/projects/domains.mjs` - domain identifier set.
- `tools/projects/project.json` - `check`, `sync-codeowners`, and `test` targets.
- `configuration/projects/` - one reviewed ownership record per project including shared package records.
- `configuration/launch-gates.json` and `configuration/measurements/pilot.json` - reviewed launch gates, pilot evidence and measurement baseline.
- `configuration/app-categories.json` and `configuration/docs/app-categories.md` - canonical category registry, accent mapping and change procedure.
- `configuration/docs/domain-ownership.md` - registered projects, shared package records, ownership tags, CODEOWNERS rules, transfer, and access boundaries.
- `configuration/docs/domain-taxonomy.md` - provisional domain taxonomy and domain scope notes.
- `configuration/docs/domain-onboarding.md` - domain and project placement rules, onboarding steps and pending onboarding.
- `docs/repository-structure.md` and `docs/platform-architecture.md` - repository layout, directory and team boundaries, and end-to-end platform workings.
- `configuration/docs/launch-gates.md` - launch-gate policy, pilot measurements, workflow-only project onboarding and review responsibilities.
