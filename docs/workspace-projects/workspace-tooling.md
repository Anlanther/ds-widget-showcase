# Workspace Tooling

Part of the [Workspace Projects](../workspace-projects.md) reference.

## local-backend

`local-backend` is the local Node HTTP mock backend in `tools/local-backend` for OAuth sessions, the shared app and workspace catalog, shared composition definitions, and persisted user state.
It serves JSON endpoints under `/api` on port `4400`, stores state in `tmp/local-backend/state.json`, sets an HttpOnly session cookie, scopes user state to the authenticated persona, seeds the shared catalog from built-in records and reviewed app seeds under `configuration/apps/<workflow-id>/app.json`, and seeds shared compositions from `configuration/apps/<workflow-id>/composition.json`.
`npx nx run local-backend:serve` starts the backend and builds the Node date-service entry first; `showcase:local` proxies `/api` to it.

Key paths:

- `tools/local-backend/server.mjs` - startup entry point and port parsing.
- `tools/local-backend/request-handler.mjs` - CORS, route matching with path parameters, session lookup, and error handling.
- `tools/local-backend/oauth-routes.mjs` - health and OAuth routes.
- `tools/local-backend/catalog-routes.mjs` - shared app and workspace catalog routes, capability checks, visibility filtering, and deletion cleanup.
- `tools/local-backend/catalog.mjs` - catalog validators, slug and workspace-key helpers, and default workspace creation.
- `tools/local-backend/app-catalog.seed.mjs` - seeded built-in app and workspace catalog records.
- `tools/local-backend/composition-routes.mjs` - access-filtered `/api/compositions` reads and revision-checked writes.
- `tools/local-backend/compositions.mjs` - shared composition fixture loading, seeding, and normalization from `configuration/apps/<workflow-id>/composition.json`.
- `tools/local-backend/user-routes.mjs` - authenticated user state routes, including `/api/me/widget-state` and `/api/me/apps` favourites, and capability checks.
- `tools/local-backend/normalizers.mjs` - payload validation and normalization for preferences, workspace widgets, app channels, widget state, user app favourites, and widget snapshot limits.
- `tools/local-backend/http.mjs` - JSON responses, CORS headers, cookies, and body reading.
- `tools/local-backend/mock-oauth.mjs` - personas, access rules, role capabilities, PKCE checks, authorization codes, and sessions.
- `tools/local-backend/state-store.mjs` - atomic serialized JSON state persistence with shared catalog and composition seeding and legacy migration plus per-user state including widget state snapshots and legacy grid state migration.
- `tools/local-backend/project.json` - `serve` target, which depends on `date-service:node-build`.
- `tools/local-backend/docs/local-backend.md` - endpoints, shared app catalog, shared compositions, state file, commands, options, and devcontainer requirements.
- `configuration/apps/<workflow-id>/app.json` and `composition.json` - reviewed app seeds loaded into the shared catalog and shared composition fixture definitions.

## local-widget-host

`local-widget-host` is the local development gateway in `tools/local-widget-host` that discovers widgets under `apps/widgets/<domain>/<widget>` and flat `apps/widgets/<widget>` through the shared validated inventory and serves them through one gateway port.
It reads each widget project's container name, dev server port, ownership metadata and widget type, rejects duplicate project, widget type, container or port entries, serves a combined `module-federation.manifest.json` with only reachable dev servers, proxies `/widgets/<container>/...` requests to that widget's dev server, and adds CORS headers.
`npx nx run local-widget-host:serve` starts only the gateway; `npx nx run local-widget-host:serve-widgets --widgets=<names>` or `--projects=<ids>` starts selected widget dev servers in a separate process; `npx nx run local-widget-host:sync-manifest` regenerates the local development manifest from the inventory.

Key paths:

- `tools/local-widget-host/server.mjs` - gateway manifest, availability probing, CORS, and path-prefixed proxy.
- `tools/local-widget-host/serve-widgets.mjs` - selected widget dev server runner.
- `tools/local-widget-host/widget-discovery.mjs` - validated widget inventory consumption and development manifest builder for flat and nested roots.
- `tools/local-widget-host/widget-selection.mjs` - widget and project selection parsing and matching.
- `tools/local-widget-host/sync-manifest.mjs` - writes `apps/showcase/public/module-federation.manifest.json` from the inventory.
- `tools/local-widget-host/project.json` - `serve`, `serve-widgets`, `sync-manifest`, and `test` targets.
- `tools/local-widget-host/docs/local-widget-host.md` - behavior, commands, flags, development manifest rules, and devcontainer requirements.

## ports

`ports` is the workspace port registry and graph launcher in `tools/ports`.
It owns `ports.json` as the single source of truth for local ports, widget port allocation helpers, the Nx graph launcher, and devcontainer forwarding validation.
`npx nx run ports:check` validates the registry, the shared widget inventory across flat and nested roots, development manifest entries, project configuration, and devcontainer forwarding; `npx nx run ports:sync-devcontainer` updates `.devcontainer/devcontainer.json`, and `npm run graph` starts the Nx project graph target.
See [port-registry.md](../../tools/ports/docs/port-registry.md).

Key paths:

- `tools/ports/ports.json` - shared workspace port registry.
- `tools/ports/ports.mjs` and `ports.ts` - Node and typed TypeScript port accessors.
- `tools/ports/check-ports.mjs` - registry and inventory validation, manifest sync validation, and `--fix` devcontainer synchronization.
- `tools/ports/graph.mjs` - Nx project graph launcher.
- `tools/ports/project.json` - `check`, `sync-devcontainer`, and `graph` targets.
- `tools/ports/docs/port-registry.md` - allocated ports, consumers, commands, and change steps.

## projects

`projects` is the project registry and ownership validation tooling in `tools/projects`.
It validates the project registry, shared package maintainer records, ownership tags, widget inventory and capability metadata, configured app seeds, shared composition fixtures, and generated `.github/CODEOWNERS`.
The shared widget inventory accepts flat and nested widget roots, rejects duplicate Nx project, widget type, container or port IDs, and checks nested domain folders against ownership tags.
`npx nx run projects:check` validates all records without writing, `npx nx run projects:sync-codeowners` regenerates `.github/CODEOWNERS`, and `npx nx run projects:test` runs the registry and inventory tests.
See [domain-ownership.md](../domain-ownership.md).

Key paths:

- `tools/projects/check-projects.mjs` - validation entry point, shared package coverage check, and CODEOWNERS write flag.
- `tools/projects/project-registry.mjs` - registry reading, shared package validation, CODEOWNERS generation, and CODEOWNERS validation.
- `tools/projects/widget-inventory.mjs` - flat and nested widget inventory, duplicate validation, metadata capabilities, and message wire-value collection.
- `tools/projects/app-seeds.mjs` - configured app seed loading and validation.
- `tools/projects/composition.mjs` - shared composition definition validation.
- `tools/projects/domains.mjs` - domain identifier set.
- `tools/projects/project.json` - `check`, `sync-codeowners`, and `test` targets.
- `configuration/projects/` - one reviewed ownership record per project including shared package records.
- `docs/domain-ownership.md` - domain taxonomy, registered projects, shared package records, ownership tags, CODEOWNERS rules, transfer, and access boundaries.

## widget-plugin

`widget-plugin` is the local Nx plugin in `tools/widget-plugin` that provides the `@workspace/widget-plugin:widget-library` generator.
The generator requires a registered `--project`, validates the project registry and shared widget inventory, derives the domain, scaffolds a widget remote under `apps/widgets/<domain>/<name>`, allocates the next free widget port from the inventory, and writes remote configuration, standalone preview, persisted state scaffold, ownership tags and documentation without editing host files; see [widget-library.md](../../tools/widget-plugin/docs/widget-library.md).
Create a widget remote with:

```sh
npx nx g @workspace/widget-plugin:widget-library notes --project issuer-research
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
