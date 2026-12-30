# Project Validation

`tools/projects` validates the ownership and composition records shared by the Nx workspace, local backend and widget generator.
It runs without executing widget remotes.

## Commands

```sh
npx nx run projects:check
npx nx run projects:sync-codeowners
npx nx run projects:test
npx nx run local-backend:test
```

`projects:check` validates all records and exits with a non-zero status on errors.
`projects:sync-codeowners` rewrites `.github/CODEOWNERS` after record, app composition or path changes.
`projects:test` runs the registry, grouped inventory and widget metadata, domain group, lifecycle, CODEOWNERS, app category registry and seed, composition export, launch gate and pilot measurement tests.

## Validated records

- Project records in `configuration/projects/<project-id>.json`, including domain IDs, maintainers, reviewers, environments, release approvers, structured `e2eSuites` entries, support runbooks and complete root spec coverage.
- Shared package records with package names, paths, maintainers, reviewers, supported consumers, compatibility windows, `consumerValidation` commands and `consumerSuites` specs.
- `project:<id>` and `domain:<id>` ownership tags, grouped widget paths, registered domain widget groups, lifecycle record coverage and dispositions, and duplicate Nx project, widget type, container or port entries.
- Widget metadata capabilities, including known interop message wire values.
- The canonical app category registry in `configuration/app-categories.json`, including schema version, default category, unique kebab-case IDs, unique canonical labels, valid accent palette keys and seed category matches.
- Reviewed app seeds under `configuration/apps/<workflow-id>/app.json`, including canonical category validation.
- Shared composition definitions under `configuration/apps/<workflow-id>/composition.json`, including app and workspace references, placement IDs, layout bounds, required message links and versioned `composition-export` document validation.
- Generated `.github/CODEOWNERS` content, including workflow-owned `configuration/apps/<workflow-id>/` entries derived from composition owner projects.
- Launch gates in `configuration/launch-gates.json`, including required gate evidence, existing suites and releases, and explicit production onboarding approval for projects that declare production support.
- Pilot measurements in `configuration/measurements/pilot.json`, including recomputed cross-domain reuse counts, timing budgets, request budgets and evidence file references.
- Widget metadata compatibility fields, while release descriptor, environment pointer, host profile and catalogue compatibility validation lives in `tools/releases` and runs through `npx nx run releases:check`.

## Module layout

Internal modules are grouped into `composition/`, `launch/`, `ownership/`, `pilot/`, `records/` and `widgets/`, while `check-projects.mjs`, `project-registry.mjs`, `widget-inventory.mjs`, `domain-groups.mjs`, `domains.mjs` and `pilot-measurements.mjs` stay at the package root as entrypoints and public facades.

- `widget-inventory.mjs` is the public inventory facade over scanning, metadata parsing, config readers and interop wire-value collection.
- `widgets/widget-metadata.mjs` is the constants-directory metadata loader facade over `widgets/widget-metadata-readers.mjs` for TypeScript AST literal parsing and `widgets/widget-metadata-rules.mjs` for literal validation and defaults; `widgets/widget-metadata.test.mjs`, `widgets/widget-metadata-readers.test.mjs` and `widgets/widget-metadata-rules.test.mjs` cover file selection, parse and read errors, defaults, rule ordering and AST literal readers.
- `records/app-categories.mjs` loads and validates the canonical app category registry in `configuration/app-categories.json`, resolves canonical labels and is shared by app seed validation, the local backend and `check-projects.mjs`.
- `domain-groups.mjs` validates controlled capability groups in `configuration/domains/<domain>.json` for grouped widget paths.
- `widgets/widget-lifecycle.mjs` validates lifecycle status, review dates and replace, merge or removal dispositions in `configuration/widgets/<widget-type>.json`.
- `project-registry.mjs` is the public registry facade over registry membership checks, record validation, shared package validation, suite catalog validation, team validation and CODEOWNERS generation.
- The suite catalog check rejects root specs without an owning `e2eSuites` entry, conflicting suite descriptors, consumer suites not owned by supported consumers and missing specs.
- `check-projects.mjs` orchestrates ownership, widget metadata, shared package coverage, composition and CODEOWNERS checks.
- `composition/composition.mjs` validates composition definitions through `composition/composition-workspace-validation.mjs` for workspace references and widget types, `composition/composition-placement-validation.mjs` for placement bounds and uniqueness, and `composition/composition-link-validation.mjs` for required message links.
- `widgets/widget-grouping.mjs` derives widget type to domain and widget group metadata from the widget and domain group inventories for catalogue snapshots and backend reports.
- `composition/composition-export.mjs` creates and validates versioned `composition-export` documents and compares canonical composition content for idempotent imports; `composition/composition-export.test.mjs` covers versioning, workflow ID matching and metadata-independent comparison.
- `launch/launch-gates.mjs` is the facade and loader over `launch/launch-gate-rules.mjs` for gate declarations, required gate checks and passed evidence, `launch/launch-evidence-rules.mjs` for pilot evidence entries and references, and `launch/production-onboarding-rules.mjs` for production onboarding approval, production support and release approver policy.
- `launch/launch-gates.test.mjs`, `launch/launch-gate-rules.test.mjs`, `launch/launch-evidence-rules.test.mjs` and `launch/production-onboarding-rules.test.mjs` cover the loader, facade, error ordering and pure rule behavior.
- `records/release-paths.mjs` provides the shared workspace file and release descriptor existence checks used by launch gates and pilot measurements.
- `pilot-measurements.mjs` is the facade and loader over `pilot/pilot-schema.mjs` for record schema and metric keys, `pilot/cross-domain-reuse.mjs` for computed counts and stale checks, `pilot/pilot-timed-metrics.mjs` for timing budgets and references, and `pilot/pilot-startup-metrics.mjs` for catalogue startup request budgets; `pilot-measurements.test.mjs` covers computed counts, stale values and over-budget records, and `pilot/cross-domain-reuse.test.mjs` covers the pure reuse computation and validation.

## Related docs

See [app-categories.md](../../../configuration/docs/app-categories.md) for the app category registry schema, canonical labels, accent mapping and change procedure.
See [domain-ownership.md](../../../configuration/docs/domain-ownership.md) for the registry schema and review rules and [domain-taxonomy.md](../../../configuration/docs/domain-taxonomy.md) for the domain taxonomy.
See [widget-onboarding.md](../../../configuration/docs/widget-onboarding.md) for the onboarding sequence that runs these checks.
See [releases.md](../../releases/docs/releases.md) for release descriptor, pointer and catalogue compatibility validation.
See [launch-gates.md](../../../configuration/docs/launch-gates.md) for launch-gate policy, pilot measurements and workflow-only project onboarding.
See [compositions.md](../../../apps/showcase/docs/compositions.md), [local-backend.md](../../local-backend/docs/local-backend.md) and [ADR 0008](../../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md) for workflow maintainer composition authoring, import, catalogue search and publication validation.
