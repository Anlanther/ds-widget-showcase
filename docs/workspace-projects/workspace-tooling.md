# Workspace Tooling

Part of the [Workspace Projects](../workspace-projects.md) reference.

## docs-check

`docs` is the documentation integrity tooling in `tools/docs-check`; its docs live at `tools/docs-check/docs/index.md`, while `tools/docs/index.md` is the tooling group docs hub.
It validates docs index hierarchies, local Markdown links, ADR index rows, package README pointers, project docs coverage and Markdown dash style through `npm run docs:check` and `npx nx run docs:check`.

Key paths:

- `tools/docs-check/check-docs.mjs` - dependency-free documentation checker CLI and `checkRepository` facade using file and line diagnostics.
- `tools/docs-check/checks/check-repository.mjs`, `checks/index-check.mjs`, `checks/adr-index-check.mjs`, `checks/docs-hierarchy-check.mjs`, `checks/coverage-checks.mjs` and `checks/text-checks.mjs` - focused check composition, index orchestration and repository checks.
- `tools/docs-check/rules/index-table-rules.mjs` and `rules/index-placement-rules.mjs`, plus `tools/docs-check/support/markdown.mjs` and `support/workspace-files.mjs` - pure index rule validation, Markdown parsing and filesystem discovery modules.
- `tools/docs-check/checks/check-repository.test.mjs`, `index-check.test.mjs`, `adr-index-check.test.mjs`, `docs-hierarchy-check.test.mjs`, `coverage-checks.test.mjs` and `text-checks.test.mjs`, with shared fixtures in `tools/docs-check/support/docs-check-test-helpers.mjs`, plus focused `tools/docs-check/support/markdown.test.mjs`, `tools/docs-check/rules/index-table-rules.test.mjs` and `tools/docs-check/rules/index-placement-rules.test.mjs` - repository tests for each check module and pure rule tests for index hierarchies, group hubs, links, duplicates, ADR rows, README pointers, coverage and dash detection.
- `tools/docs-check/project.json` - `check` and `test` targets under the `docs` Nx project name.
- `tools/docs-check/docs/check-docs.md` - validation rules, behavior and commands.
- `tools/docs/index.md` - tooling group docs hub linking every tooling package docs index.

## local-backend

`local-backend` is the local Node HTTP mock backend in `tools/local-backend` for OAuth sessions, the shared app and workspace catalog, shared composition definitions and publications, catalogue search, widget release records, and persisted user state.
It serves JSON endpoints under `/api` on port `4400`, stores state in `tmp/local-backend/state.json`, sets an HttpOnly session cookie, scopes user state to the authenticated persona, validates app categories against `configuration/app-categories.json` and exposes them at `GET /api/app-categories`, seeds the shared catalog from built-in records and reviewed app seeds under `configuration/apps/<workflow-id>/app.json`, seeds shared compositions and publications from `configuration/apps/<workflow-id>/composition.json`, and seeds release descriptors, environment pointers, catalogue snapshots and availability records from `configuration/releases`, `configuration/environments` and `configuration/host`.
`npx nx run local-backend:serve` starts the backend and builds the Node date-service entry first; `showcase:local` proxies `/api` to it, and `npx nx run local-backend:test` runs the composition authoring and publication tests.

Key paths:

- `tools/local-backend/server.mjs` - startup entry point and port parsing.
- `tools/local-backend/http/request-handler.mjs` - CORS, route matching with path parameters, session lookup, and error handling.
- `tools/local-backend/auth/oauth-routes.mjs` - health and OAuth routes.
- `tools/local-backend/catalog/catalog-routes.mjs` - route composition facade for the shared app and workspace catalog routes.
- `tools/local-backend/catalog/app-category-routes.mjs` - authenticated `/api/app-categories` endpoint serving the canonical category registry.
- `tools/local-backend/catalog/catalog-route-helpers.mjs`, `catalog/catalog-app-routes.mjs` and `catalog/catalog-workspace-routes.mjs` - capability checks, visibility filtering, lookup and cleanup helpers plus app and workspace route handlers.
- `tools/local-backend/catalog.mjs` - public facade for app category registry loading and canonicalization, catalog value helpers, input payload normalizers and stored catalog normalizers.
- `tools/local-backend/catalog/catalog-category-registry.mjs`, `catalog/catalog-values.mjs`, `catalog/catalog-input-normalizers.mjs` and `catalog/catalog-stored-normalizers.mjs` - category registry loading and stored category canonicalization, icon tone and layout-mode checks, kebab-case slug and workspace-key helpers, default workspace creation, payload normalizers with HTTP 400 errors, and legacy stored app and workspace normalizers.
- `tools/local-backend/catalog/app-categories.test.mjs`, `catalog-values.test.mjs`, `catalog-input-normalizers.test.mjs` and `catalog-stored-normalizers.test.mjs` - category registry route and canonicalization tests plus catalog value, input normalizer and stored normalizer tests.
- `tools/local-backend/catalog/app-catalog.seed.mjs` - seeded built-in app and workspace catalog records.
- `tools/local-backend/composition/composition-routes.mjs` - declarative route table for access-filtered `/api/compositions` reads and exports, revision-checked writes and imports, environment composition publications and `/api/catalogues/:environment/search`.
- `tools/local-backend/composition/composition-authoring-handlers.mjs`, `composition/composition-publication-handlers.mjs`, `composition/composition-visibility.mjs` and `composition/composition-route-helpers.mjs` - named composition authoring and publication route handlers, session visibility filtering and route context, payload, result and catalogue snapshot helpers.
- `tools/local-backend/composition-state.mjs` - public facade for workflow maintainer checks, composition records, import validation, publish-time validation and publication state transitions.
- `tools/local-backend/composition/composition-records.mjs`, `composition/composition-authorization.mjs`, `composition/composition-write-pipeline.mjs`, `composition/composition-import.mjs`, `composition/composition-publish.mjs` and `composition/composition-publish-rules.mjs` - composition record access, authorization, shared write and import update pipeline, import use case, publication use case and pure publish validation rules.
- `tools/local-backend/composition/composition-search.mjs` - catalogue search filtering over access-filtered snapshots.
- `tools/local-backend/widget-lifecycle.mjs` - public facade for widget usage state and lifecycle report construction.
- `tools/local-backend/widget-lifecycle/widget-usage-state.mjs`, `widget-lifecycle/widget-references.mjs` and `widget-lifecycle/widget-lifecycle-report.mjs` - usage aggregates, composition and saved placement references, retirement blockers and report assembly.
- `tools/local-backend/composition-state.test.mjs` plus `tools/local-backend/composition/composition-import.test.mjs`, `composition-write-pipeline.test.mjs`, `composition-publish.test.mjs` and `composition-search.test.mjs`, with shared fixtures in `tools/local-backend/composition/composition-test-helpers.mjs` - seed restoration, import idempotency, revision, workflow maintainer, write, publication validation and catalogue search tests.
- `tools/local-backend/composition/composition-records.test.mjs`, `composition-authorization.test.mjs` and `composition-publish-rules.test.mjs`, plus `tools/local-backend/widget-lifecycle/widget-usage-state.test.mjs`, `widget-lifecycle-report.test.mjs` and `widget-references.test.mjs` - record access, pure authorization, publish rule, usage state, lifecycle report and reference tests.
- `tools/local-backend/composition/composition-routes.test.mjs`, `composition-authoring-handlers.test.mjs`, `composition-publication-handlers.test.mjs` and `composition-visibility.test.mjs` - route table, request validation, session visibility filtering, write, import and publication handler tests.
- `tools/local-backend/catalog/project-routes.mjs` - authenticated project summary and workflow maintainer flags for authoring.
- `tools/local-backend/compositions.mjs` - shared composition fixture loading, versioned export validation, seeding, publication seeding, and normalization from `configuration/apps/<workflow-id>/composition.json`.
- `tools/local-backend/release/release-routes.mjs` - declarative route table for release descriptor registration and reads, environment pointer promotion and rollback, availability controls, audit reads and access-filtered catalogue snapshots.
- `tools/local-backend/release/release-query-handlers.mjs`, `release/release-authoring-handlers.mjs` and `release/release-route-helpers.mjs` - named release query and authoring route handlers plus route context, payload, result and disabled-widget helpers.
- `tools/local-backend/releases.mjs` - public facade for release state seeding and stored release-state normalization.
- `tools/local-backend/release/release-seed-state.mjs`, `release/release-record-normalizers.mjs`, `release/release-catalogue-normalizer.mjs` and `release/release-state-normalization.mjs` - release descriptor, pointer, catalogue snapshot, disabled widget and audit seeding and reset from `configuration/` fixtures, pure stored record normalization rules, catalogue snapshot normalization and the release-state normalization use case.
- `tools/local-backend/releases.test.mjs` plus `tools/local-backend/release/release-record-normalizers.test.mjs`, `release-catalogue-normalizer.test.mjs`, `release-routes.test.mjs`, `release-query-handlers.test.mjs`, `release-registration-handlers.test.mjs`, `release-pointer-handlers.test.mjs` and `release-availability-handlers.test.mjs`, with shared route fixtures in `tools/local-backend/release/release-test-helpers.mjs` - release seeding, stored record normalization, catalogue snapshot, route table, query handler and authoring handler tests.
- `tools/local-backend/auth/user-routes.mjs` - authenticated user state routes, including `/api/me/widget-state` and `/api/me/apps` favourites, and capability checks.
- `tools/local-backend/normalizers.mjs` - public facade over `tools/local-backend/normalizers/normalizers-preferences.mjs`, `normalizers/normalizers-workspace.mjs`, `normalizers/normalizers-widget-state.mjs`, `normalizers/normalizers-widget-collapse.mjs` and `normalizers/normalizers-user.mjs`, with shared guards in `normalizers/normalizer-primitives.mjs`, for preference, workspace widget, widget state, collapsed widget, app channel and user app favourite payloads.
- `tools/local-backend/http/http.mjs` - JSON responses, CORS headers, cookies, and body reading.
- `tools/local-backend/auth/mock-oauth.mjs`, `auth/mock-identity.mjs` and `auth/access-rules.mjs` - OAuth flow, personas and capabilities, and access rules.
- `tools/local-backend/state/state-store.mjs`, `state/state-normalization.mjs` and `state/legacy-state-migration.mjs` - atomic serialized JSON state persistence, normalization and compatibility state migration.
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

- `tools/local-widget-host/server.mjs` - gateway CLI entrypoint, port and public origin resolution, discovery startup and gateway lifecycle.
- `tools/local-widget-host/gateway/gateway-server.mjs` - gateway HTTP server lifecycle, coalesced widget refresh and handler wiring.
- `tools/local-widget-host/gateway/gateway-router.mjs` - ordered route table and request dispatch for manifest, summary, inventory, release asset and widget proxy paths.
- `tools/local-widget-host/gateway/gateway-handlers.mjs` - named manifest, summary, inventory, release asset and widget proxy handlers plus manifest and widget summary payload builders.
- `tools/local-widget-host/gateway/gateway-release-assets.mjs` - release asset path resolution, content types, cache headers and file streaming under `/releases/`.
- `tools/local-widget-host/gateway/gateway-widget-proxy.mjs` - widget proxy target parsing and dev server request forwarding.
- `tools/local-widget-host/gateway/gateway-widget-availability.mjs` - widget dev server port probing.
- `tools/local-widget-host/gateway/gateway-http.mjs` - CORS headers and JSON, text and preflight response helpers.
- `tools/local-widget-host/gateway/gateway-router.test.mjs`, `gateway-handlers.test.mjs`, `gateway-release-assets.test.mjs`, `gateway-widget-proxy.test.mjs`, `gateway-widget-availability.test.mjs`, `gateway-server.test.mjs` and `server.test.mjs` - routing, handler payload, release asset, proxy, availability, lifecycle and port resolution tests.
- `tools/local-widget-host/serve-widgets.mjs` - selected widget dev server runner.
- `tools/local-widget-host/discovery/widget-discovery.mjs` - validated widget inventory consumption and development manifest builder for grouped roots.
- `tools/local-widget-host/discovery/widget-selection.mjs` - widget and project selection parsing and matching.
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
- `tools/ports/check-ports.mjs` - registry and inventory validation, manifest sync validation, and optional `--fix` local devcontainer synchronization entrypoint.
- `tools/ports/checks/port-checks.mjs` and `checks/devcontainer-sync.mjs`, plus `tools/ports/rules/port-registry-rules.mjs`, `rules/manifest-port-rules.mjs`, `rules/project-config-rules.mjs` and `rules/devcontainer-port-rules.mjs` - check use case, devcontainer forward-port synchronization and pure registry, manifest, project configuration and devcontainer rules.
- `tools/ports/rules/port-registry-rules.test.mjs`, `manifest-port-rules.test.mjs`, `project-config-rules.test.mjs` and `devcontainer-port-rules.test.mjs`, plus `tools/ports/checks/devcontainer-sync.test.mjs` and `tools/ports/check-ports.test.mjs` - pure rule, devcontainer synchronization and CLI entrypoint tests.
- `tools/ports/graph.mjs` - Nx project graph launcher.
- `tools/ports/project.json` - `check`, `sync-devcontainer`, `graph`, and `test` targets.
- `tools/ports/docs/port-registry.md` - allocated ports, consumers, commands, and change steps.

## projects

`projects` is the project registry and ownership validation tooling in `tools/projects`.
It validates the project registry, shared package maintainer records, ownership tags, widget inventory and capability metadata, the canonical app category registry and configured app seeds, shared composition fixtures, launch gates, pilot measurements and generated `.github/CODEOWNERS`.
The shared widget inventory requires grouped widget roots, rejects unregistered groups and duplicate Nx project, widget type, container or port IDs, and checks domain folders against ownership tags.
`npx nx run projects:check` validates all records without writing, `npx nx run projects:sync-codeowners` regenerates `.github/CODEOWNERS`, and `npx nx run projects:test` runs the registry, inventory and widget metadata, versioned composition export, launch gate and pilot measurement tests.
See [domain-ownership.md](../../configuration/docs/domain-ownership.md) and [launch-gates.md](../../configuration/docs/launch-gates.md).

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
- `tools/releases/validation/release-constants.mjs`, `validation/release-descriptor-rules.mjs`, `validation/widget-release-rules.mjs`, `validation/widget-compatibility-rules.mjs`, `validation/widget-inventory-rules.mjs` and `validation/pointer-fixture-rules.mjs` - focused validation rules for descriptor fields, widget entries, host compatibility, inventory alignment and pointer fixtures.
- `tools/releases/release-validation.test.mjs` plus `tools/releases/validation/release-descriptor-rules.test.mjs`, `widget-release-rules.test.mjs`, `pointer-fixture-rules.test.mjs`, `widget-compatibility-rules.test.mjs` and `widget-inventory-rules.test.mjs` - validation facade, fixture validation and pure rule tests.
- `tools/releases/records/host-profile.mjs` and `tools/releases/records/semver.mjs` - host runtime profile loading and semver range compatibility, with range matching covered by `semver.test.mjs`.
- `tools/releases/records/catalogue.mjs` and `catalogue.test.mjs` - deployed catalogue snapshot building, capability grouping, session access filtering and their tests.
- `tools/releases/records/release-fixtures.mjs` and `release-fixtures.test.mjs` - release descriptor and pointer fixture readers, configuration loading and validation with collected errors, seed pointer environment shaping and fixture loading tests.
- `tools/releases/release-state.mjs` - public facade for descriptor registration, promotion, rollback, availability and audit state transitions.
- `tools/releases/state/release-state-access.mjs`, `state/release-action-pipeline.mjs`, `state/promote-release.mjs`, `state/rollback-release.mjs`, `state/disable-widget.mjs` and `state/register-release.mjs` - release record access, shared authorization, pointer, catalogue and commit pipeline, and focused action use cases.
- `tools/releases/state/release-state-access.test.mjs`, `register-release.test.mjs`, `promote-release.test.mjs`, `rollback-release.test.mjs`, `disable-widget.test.mjs` and `release-action-pipeline.test.mjs` - state access, registration, promotion, rollback, availability and shared pipeline tests.
- `tools/releases/state/release-test-helpers.mjs` - shared package-local fixture context, session and descriptor lookup helpers for the release tests.
- `tools/releases/publishing/registry-assets.mjs`, `publish-release.mjs`, `publishing/publish-release-options.mjs`, `publishing/publish-descriptor.mjs`, `publishing/publish-release-use-case.mjs` and `publishing/publish-release-cli.mjs` - immutable asset digesting and publication; `publish-release.mjs` is the guarded CLI entrypoint over options parsed through `tools/shared/cli/cli-args.mjs`, descriptor preparation, the publish use case and the text adapter.
- `tools/releases/publishing/publish-release.test.mjs`, `publish-release-options.test.mjs`, `publish-descriptor.test.mjs`, `publish-release-use-case.test.mjs` and `registry-assets.test.mjs` - publish CLI, option parsing, descriptor, descriptor writing and directory digest tests.
- `tools/releases/check-releases.mjs` - fixture and optional published asset verification entry point.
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
- `tools/test-plan/plan/plan-catalog.mjs`, `plan/plan-context.mjs`, `plan/plan-loader.mjs` and `plan/plan-resolver.mjs` - catalog and context loading plus ordered path rule resolution.
- `tools/test-plan/path-rules/` - one module per path category and the ordered registry in `path-rules/index.mjs`.
- `tools/test-plan/plan/plan-cli.mjs` and `plan/plan-filter.mjs`, plus `tools/test-plan/git/git-changed-paths.mjs` - CLI options and output, suite filtering and git changed paths.
- `tools/test-plan/plan-e2e.test.mjs`, `tools/test-plan/plan/plan-resolver.test.mjs`, `tools/test-plan/path-rules/*.test.mjs`, `tools/test-plan/plan/plan-catalog.test.mjs` and `tools/test-plan/plan/plan-filter.test.mjs`, with shared read model fixtures in `tools/test-plan/plan/plan-test-helpers.mjs` - integration, resolver precedence, path rule, plan formatting and filter tests.
- `tools/test-plan/project.json` - `plan` and `test` targets.
- `tools/test-plan/docs/plan-e2e.md` - change classification table, module layout, commands and related docs.

## tooling-conventions

`tools/docs/tool-conventions.md` defines the layering, module boundaries, contracts, shared-layer admission and validation rules for Node tooling under `tools/`.
`tools/check-tool-module-size.mjs` enforces the 250-line hard ceiling for runtime `.mjs` modules under `tools/`, ignores `*.test.mjs` files and uses `OVERSIZED_MODULE_ALLOWLIST` for justified exceptions; `npm run test:tools` runs its guard test and `npm run tool-conventions:check` reports oversized runtime tool modules directly.

## shared

`tools/shared` contains policy-free primitives shared by tool packages: validation guards in `validation/validation.mjs`, declarative CLI parsing in `cli/cli-args.mjs`, failure results in `results/results.mjs`, selection token helpers in `selection/selection-tokens.mjs` and text helpers in `text/text.mjs`.
Domain helpers such as project registry membership checks stay in their owning package, and the deploy and release CLIs parse arguments through `parseCliArgs`.
Tests for the shared primitives live beside the modules and run through `npm run test:tools`.
Admission and contracts are defined in [tool-conventions.md](../../tools/docs/tool-conventions.md).

## widget-plugin

`widget-plugin` is the local Nx plugin in `tools/widget-plugin` that provides the `@workspace/widget-plugin:widget-library` generator.
The generator requires a registered `--project` and domain `--group`, validates the project registry, domain group registry and shared widget inventory, derives the grouped path, scaffolds a widget remote under `apps/widgets/<domain>/<widget-group>/<name>`, allocates the next free widget port from the inventory, writes a default experiment lifecycle record and writes remote configuration, standalone preview, persisted state scaffold, widget `storybook/` stories and mocks, ownership tags and documentation without editing host files; see [widget-library.md](../../tools/widget-plugin/docs/widget-library.md).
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
