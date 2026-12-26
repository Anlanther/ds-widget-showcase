# Workspace Tooling

Part of the [Workspace Projects](../workspace-projects.md) reference.

## docs-check

`docs` is the documentation integrity tooling in `tools/docs-check`; its docs live at `tools/docs-check/docs/index.md`, while `tools/docs/index.md` is the tooling group docs hub.
It validates docs index hierarchies, local Markdown links, ADR index rows, package README pointers, project docs coverage and Markdown dash style through `npm run docs:check` and `npx nx run docs:check`.

Key paths:

- `tools/docs-check/check-docs.mjs` - dependency-free documentation checker CLI and `checkRepository` facade using file and line diagnostics.
- `tools/docs-check/check-repository.mjs`, `index-check.mjs`, `markdown.mjs`, `index-table-rules.mjs`, `index-placement-rules.mjs`, `adr-index-check.mjs`, `docs-hierarchy-check.mjs`, `coverage-checks.mjs`, `text-checks.mjs` and `workspace-files.mjs` - focused check composition, index orchestration, Markdown parsing, index rule validation and filesystem discovery modules.
- `tools/docs-check/check-docs.test.mjs` and focused `markdown.test.mjs`, `index-table-rules.test.mjs` and `index-placement-rules.test.mjs` - repository tests and pure rule tests for index hierarchies, group hubs, links, duplicates, ADR rows, README pointers, coverage and dash detection.
- `tools/docs-check/project.json` - `check` and `test` targets under the `docs` Nx project name.
- `tools/docs-check/docs/check-docs.md` - validation rules, behavior and commands.
- `tools/docs/index.md` - tooling group docs hub linking every tooling package docs index.

## local-backend

`local-backend` is the local Node HTTP mock backend in `tools/local-backend` for OAuth sessions, the shared app and workspace catalog, shared composition definitions and publications, catalogue search, widget release records, and persisted user state.
It serves JSON endpoints under `/api` on port `4400`, stores state in `tmp/local-backend/state.json`, sets an HttpOnly session cookie, scopes user state to the authenticated persona, validates app categories against `configuration/app-categories.json` and exposes them at `GET /api/app-categories`, seeds the shared catalog from built-in records and reviewed app seeds under `configuration/apps/<workflow-id>/app.json`, seeds shared compositions and publications from `configuration/apps/<workflow-id>/composition.json`, and seeds release descriptors, environment pointers, catalogue snapshots and availability records from `configuration/releases`, `configuration/environments` and `configuration/host`.
`npx nx run local-backend:serve` starts the backend and builds the Node date-service entry first; `showcase:local` proxies `/api` to it, and `npx nx run local-backend:test` runs the composition authoring and publication tests.

Key paths:

- `tools/local-backend/server.mjs` - startup entry point and port parsing.
- `tools/local-backend/request-handler.mjs` - CORS, route matching with path parameters, session lookup, and error handling.
- `tools/local-backend/oauth-routes.mjs` - health and OAuth routes.
- `tools/local-backend/catalog-routes.mjs` - route composition facade for the shared app and workspace catalog routes.
- `tools/local-backend/app-category-routes.mjs` - authenticated `/api/app-categories` endpoint serving the canonical category registry.
- `tools/local-backend/catalog-route-helpers.mjs`, `catalog-app-routes.mjs` and `catalog-workspace-routes.mjs` - capability checks, visibility filtering, lookup and cleanup helpers plus app and workspace route handlers.
- `tools/local-backend/catalog.mjs` - catalog validators, app category canonicalization, slug and workspace-key helpers, and default workspace creation.
- `tools/local-backend/app-catalog.seed.mjs` - seeded built-in app and workspace catalog records.
- `tools/local-backend/composition-routes.mjs` - access-filtered `/api/compositions` reads and exports, revision-checked writes and imports, environment composition publications and `/api/catalogues/:environment/search`.
- `tools/local-backend/composition-state.mjs` - public facade for workflow maintainer checks, composition records, import validation, publish-time validation and publication state transitions.
- `tools/local-backend/composition-records.mjs`, `composition-authorization.mjs`, `composition-write-pipeline.mjs`, `composition-import.mjs`, `composition-publish.mjs` and `composition-publish-rules.mjs` - composition record access, authorization, shared write and import update pipeline, import use case, publication use case and pure publish validation rules.
- `tools/local-backend/composition-search.mjs` - catalogue search filtering over access-filtered snapshots.
- `tools/local-backend/widget-lifecycle.mjs` - public facade for widget usage state and lifecycle report construction.
- `tools/local-backend/widget-usage-state.mjs`, `widget-references.mjs` and `widget-lifecycle-report.mjs` - usage aggregates, composition and saved placement references, retirement blockers and report assembly.
- `tools/local-backend/composition-state.test.mjs`, `composition-records.test.mjs`, `composition-authorization.test.mjs`, `composition-publish-rules.test.mjs`, `widget-lifecycle.test.mjs` and `widget-references.test.mjs` - import idempotency, revision, workflow maintainer, publication validation, pure rule, reference and lifecycle report tests.
- `tools/local-backend/project-routes.mjs` - authenticated project summary and workflow maintainer flags for authoring.
- `tools/local-backend/compositions.mjs` - shared composition fixture loading, versioned export validation, seeding, publication seeding, and normalization from `configuration/apps/<workflow-id>/composition.json`.
- `tools/local-backend/release-routes.mjs` - release descriptor registration and reads, environment pointer promotion and rollback, availability controls, audit reads and access-filtered catalogue snapshots.
- `tools/local-backend/releases.mjs` - release descriptor, pointer, catalogue snapshot, disabled widget and audit seeding and normalization from `configuration/` fixtures.
- `tools/local-backend/user-routes.mjs` - authenticated user state routes, including `/api/me/widget-state` and `/api/me/apps` favourites, and capability checks.
- `tools/local-backend/normalizers.mjs` - public facade plus focused preference, workspace, widget-state and user normalizer modules.
- `tools/local-backend/http.mjs` - JSON responses, CORS headers, cookies, and body reading.
- `tools/local-backend/mock-oauth.mjs`, `mock-identity.mjs` and `access-rules.mjs` - OAuth flow, personas and capabilities, and access rules.
- `tools/local-backend/state-store.mjs`, `state-normalization.mjs` and `legacy-state-migration.mjs` - atomic serialized JSON state persistence, normalization and compatibility state migration.
- `tools/local-backend/project.json` - `serve` and `test` targets; `serve` depends on `date-service:node-build`.
- `tools/local-backend/docs/local-backend.md` and `recipes.md` - endpoints, shared app catalog, shared compositions and publications, catalogue search, state file, fixture and authoring test recipes, access rules, commands, options and devcontainer requirements.
- `configuration/app-categories.json` - canonical app category registry, default category and category-to-accent palette mapping.
- `configuration/apps/<workflow-id>/app.json` and `composition.json` - reviewed app seeds loaded into the shared catalog and shared composition fixture definitions.
- `configuration/host/runtime-profile.json`, `configuration/releases/<project-id>/<release-id>.json` and `configuration/environments/<environment>/pointers.json` - host compatibility profile, immutable release descriptors and seeded environment pointers.

## local-widget-host

`local-widget-host` is the local development gateway in `tools/local-widget-host` that discovers widgets under grouped `apps/widgets/<domain>/<widget-group>/<widget>` paths through the shared validated inventory and serves them through one gateway port.
It reads each widget project's container name, dev server port, ownership metadata and widget type, rejects duplicate project, widget type, container or port entries, serves a combined `module-federation.manifest.json` with only reachable dev servers, proxies `/widgets/<container>/...` requests to that widget's dev server, serves immutable published release assets under `/releases/...`, and adds CORS headers.
`npx nx run local-widget-host:serve` starts only the gateway; `npx nx run local-widget-host:serve-widgets --widgets=<names>` or `--projects=<ids>` starts selected widget dev servers in a separate process; `npx nx run local-widget-host:sync-manifest` regenerates the local development manifest from the inventory.

Key paths:

- `tools/local-widget-host/server.mjs` - gateway manifest, availability probing, CORS, and path-prefixed proxy.
- `tools/local-widget-host/serve-widgets.mjs` - selected widget dev server runner.
- `tools/local-widget-host/widget-discovery.mjs` - validated widget inventory consumption and development manifest builder for grouped roots.
- `tools/local-widget-host/widget-selection.mjs` - widget and project selection parsing and matching.
- `tools/local-widget-host/sync-manifest.mjs` - writes `apps/showcase/public/module-federation.manifest.json` from the inventory.
- `tools/local-widget-host/project.json` - `serve`, `serve-widgets`, `sync-manifest`, and `test` targets.
- `tools/local-widget-host/docs/local-widget-host.md` - behavior, commands, flags, development manifest rules, and devcontainer requirements.

## ports

`ports` is the workspace port registry and graph launcher in `tools/ports`.
It owns `ports.json` as the single source of truth for local ports, widget port allocation helpers, the Nx graph launcher, and optional local devcontainer port synchronization.
`npx nx run ports:check` validates the registry, the shared widget inventory across grouped roots, development manifest entries, and project configuration without reading devcontainer configuration; `npx nx run ports:sync-devcontainer` optionally updates a local `.devcontainer/devcontainer.json`, and `npm run graph` starts the Nx project graph target.
See [port-registry.md](../../tools/ports/docs/port-registry.md).

Key paths:

- `tools/ports/ports.json` - shared workspace port registry.
- `tools/ports/ports.mjs` and `ports.ts` - Node and typed TypeScript port accessors.
- `tools/ports/check-ports.mjs` - registry and inventory validation, manifest sync validation, and optional `--fix` local devcontainer synchronization.
- `tools/ports/graph.mjs` - Nx project graph launcher.
- `tools/ports/project.json` - `check`, `sync-devcontainer`, and `graph` targets.
- `tools/ports/docs/port-registry.md` - allocated ports, consumers, commands, and change steps.

## projects

`projects` is the project registry and ownership validation tooling in `tools/projects`.
It validates the project registry, shared package maintainer records, ownership tags, widget inventory and capability metadata, the canonical app category registry and configured app seeds, shared composition fixtures, launch gates, pilot measurements and generated `.github/CODEOWNERS`.
The shared widget inventory requires grouped widget roots, rejects unregistered groups and duplicate Nx project, widget type, container or port IDs, and checks domain folders against ownership tags.
`npx nx run projects:check` validates all records without writing, `npx nx run projects:sync-codeowners` regenerates `.github/CODEOWNERS`, and `npx nx run projects:test` runs the registry, inventory, versioned composition export, launch gate and pilot measurement tests.
See [domain-ownership.md](../../configuration/docs/domain-ownership.md) and [launch-gates.md](../../configuration/docs/launch-gates.md).

Key paths:

- `tools/projects/check-projects.mjs` - validation entry point, error aggregation, and CODEOWNERS write flag.
- `tools/projects/ownership-checks.mjs`, `widget-metadata-checks.mjs` and `composition-checks.mjs` - focused validation modules used by the entry point.
- `tools/projects/project-registry.mjs`, `project-record-validation.mjs`, `shared-package-validation.mjs`, `team-validation.mjs` and `codeowners.mjs` - registry reading, record and shared-package validation, and CODEOWNERS generation.
- `tools/projects/widget-inventory.mjs`, `widget-inventory-scan.mjs`, `widget-metadata.mjs`, `widget-config-readers.mjs` and `interop-wire-values.mjs` - grouped inventory facade, scanning, metadata AST parsing, config readers and message wire-value collection.
- `tools/projects/app-categories.mjs` - canonical app category registry loading, validation and label resolution.
- `tools/projects/app-seeds.mjs` - configured app seed loading and validation using canonical categories.
- `tools/projects/composition.mjs` and focused `composition-*-validation.mjs` modules - shared composition definition validation orchestration and workspace, placement and link validators.
- `tools/projects/composition-export.mjs` and `composition-export.test.mjs` - versioned composition export creation and validation plus canonical content comparison for idempotent imports.
- `tools/projects/launch-gates.mjs` and `launch-gates.test.mjs` - launch-gate evidence, production approval and release reference validation.
- `tools/projects/release-paths.mjs` - shared workspace file and release descriptor existence checks.
- `tools/projects/pilot-measurements.mjs` plus `pilot-schema.mjs`, `cross-domain-reuse.mjs`, `pilot-timed-metrics.mjs` and `pilot-startup-metrics.mjs` - facade and loader over record schema, cross-domain reuse computation, timing budgets and startup request validation.
- `tools/projects/pilot-measurements.test.mjs`, `cross-domain-reuse.test.mjs` and `release-paths.test.mjs` - pilot measurement tests and focused rule helper tests.
- `tools/projects/domains.mjs` - domain identifier set.
- `tools/projects/project.json` - `check`, `sync-codeowners`, and `test` targets.
- `configuration/projects/` - one reviewed ownership record per project including shared package records.
- `configuration/launch-gates.json` and `configuration/measurements/pilot.json` - reviewed launch gates, pilot evidence and measurement baseline.
- `configuration/app-categories.json` and `configuration/docs/app-categories.md` - canonical category registry, accent mapping and change procedure.
- `configuration/docs/domain-ownership.md` - domain taxonomy, registered projects, shared package records, ownership tags, CODEOWNERS rules, transfer, and access boundaries.
- `configuration/docs/domain-onboarding.md` - domain and project placement rules, onboarding steps and pending onboarding.
- `docs/repository-structure.md` and `docs/platform-architecture.md` - repository layout, directory and team boundaries, and end-to-end platform workings.
- `configuration/docs/launch-gates.md` - launch-gate policy, pilot measurements, workflow-only project onboarding and review responsibilities.

## releases

`releases` is the widget release validation and publication tooling in `tools/releases`.
It validates the host runtime profile, immutable release descriptors, environment pointer fixtures, host-contract ranges, required shared-runtime singleton versions, catalogue snapshots and immutable asset digests; it also provides the `publish-release.mjs` CLI that copies built widget assets into the versioned registry layout.
`npx nx run releases:check` validates fixtures, `npx nx run releases:test` runs the release state tests, and `node tools/releases/publish-release.mjs --descriptor <path>` publishes immutable assets.
See [widget-release-model.md](../../configuration/docs/widget-release-model.md) and [releases.md](../../tools/releases/docs/releases.md).

Key paths:

- `tools/releases/release-validation.mjs` - public facade for release descriptor, widget entry, test evidence and pointer fixture validation.
- `tools/releases/release-constants.mjs`, `release-descriptor-rules.mjs`, `widget-release-rules.mjs`, `widget-compatibility-rules.mjs`, `widget-inventory-rules.mjs` and `pointer-fixture-rules.mjs` - focused validation rules for descriptor fields, widget entries, host compatibility, inventory alignment and pointer fixtures.
- `tools/releases/release-validation.test.mjs`, `widget-compatibility-rules.test.mjs`, `widget-inventory-rules.test.mjs` and `releases.test.mjs` - facade, fixture and pure rule tests.
- `tools/releases/host-profile.mjs` and `tools/releases/semver.mjs` - host runtime profile loading and semver range compatibility.
- `tools/releases/catalogue.mjs` - deployed catalogue snapshot building and session access filtering.
- `tools/releases/release-state.mjs` - public facade for descriptor registration, promotion, rollback, availability and audit state transitions.
- `tools/releases/release-state-access.mjs`, `release-action-pipeline.mjs`, `promote-release.mjs`, `rollback-release.mjs`, `disable-widget.mjs` and `register-release.mjs` - release record access, shared authorization, pointer, catalogue and commit pipeline, and focused action use cases.
- `tools/releases/release-state.test.mjs` and `release-action-pipeline.test.mjs` - state facade, fixture workflow and shared pipeline tests.
- `tools/releases/registry-assets.mjs` and `tools/releases/publish-release.mjs` - immutable asset digesting and publication.
- `tools/releases/check-releases.mjs` - fixture and optional published asset verification entry point.
- `tools/releases/releases.test.mjs` - compatibility, pointer, catalogue, access and digest tests.
- `tools/releases/project.json` - `check`, `publish`, and `test` targets.
- `tools/releases/docs/releases.md` - record schemas, commands, compatibility rules and activation behavior.
- `configuration/host/runtime-profile.json`, `configuration/releases/` and `configuration/environments/` - host profile and release fixture records.

## test-plan

`test-plan` is the registry-driven E2E selection tooling in `tools/test-plan`.
It derives the suite catalog from project records, shared package records, widget inventory and composition fixtures, resolves changed paths to suites and widget-local `e2e` targets, and emits commands for CI and local runs.
`npm run test:e2e:plan` prints the plan, `npm run test:e2e:affected` runs it, and `npx nx run test-plan:test` runs the resolver tests.
See [plan-e2e.md](../../tools/test-plan/docs/plan-e2e.md).

Key paths:

- `tools/test-plan/plan-e2e.mjs` - stable CLI entrypoint and `resolveE2ePlan` facade.
- `tools/test-plan/plan-catalog.mjs`, `plan-context.mjs`, `plan-loader.mjs` and `plan-resolver.mjs` - catalog and context loading plus ordered path rule resolution.
- `tools/test-plan/path-rules/` - one module per path category and the ordered registry in `index.mjs`.
- `tools/test-plan/plan-cli.mjs`, `plan-filter.mjs` and `git-changed-paths.mjs` - CLI options and output, suite filtering and git changed paths.
- `tools/test-plan/plan-e2e.test.mjs`, `plan-resolver.test.mjs`, `plan-catalog.test.mjs` and `plan-filter.test.mjs` - integration, resolver rule, plan formatting and filter tests.
- `tools/test-plan/project.json` - `plan` and `test` targets.
- `tools/test-plan/docs/plan-e2e.md` - change classification table, module layout, commands and related docs.

## shared

`tools/shared` contains policy-free primitives shared by tool packages: validation guards in `validation.mjs`, declarative CLI parsing in `cli-args.mjs`, failure results in `results.mjs`, selection token helpers in `selection-tokens.mjs` and text helpers in `text.mjs`.
Tests for the shared primitives live beside the modules and run through `npm run test:tools`.
Admission and contracts are defined in [tool-conventions.md](../../tools/docs/tool-conventions.md).

## widget-plugin

`widget-plugin` is the local Nx plugin in `tools/widget-plugin` that provides the `@workspace/widget-plugin:widget-library` generator.
The generator requires a registered `--project` and domain `--group`, validates the project registry, domain group registry and shared widget inventory, derives the grouped path, scaffolds a widget remote under `apps/widgets/<domain>/<widget-group>/<name>`, allocates the next free widget port from the inventory, writes a default experiment lifecycle record and writes remote configuration, standalone preview, persisted state scaffold, ownership tags and documentation without editing host files; see [widget-library.md](../../tools/widget-plugin/docs/widget-library.md).
Create a widget remote with:

```sh
npx nx g @workspace/widget-plugin:widget-library notes --project issuer-research --group issuer-research
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
npx nx run projects:check
```

Key paths:

- `tools/widget-plugin/generators.json` - generator registration.
- `tools/widget-plugin/src/generators/widget-library/` - generator factory, schema, and file templates.
- `tools/widget-plugin/tests/widget-generator.test.mjs` - dry-run host-file regression and project validation tests.
- `tools/widget-plugin/project.json` - Nx project metadata, tags, and test target.
- `tools/widget-plugin/docs/widget-library.md` - usage, registry validation, generated output, and follow-up steps.
- `tsconfig.base.json` - defines the `@workspace/widget-plugin` path alias to `tools/widget-plugin/src/index.ts`.
