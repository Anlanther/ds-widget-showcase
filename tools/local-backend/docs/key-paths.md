# Local Backend Key Paths

This document lists the key files, modules, tests, configuration fixtures, and docs for the local backend.
Backend behavior, endpoints, shared records, and recipes live in [local-backend.md](./local-backend.md), [local-backend-endpoints.md](./local-backend-endpoints.md), [shared-catalog.md](./shared-catalog.md), and [recipes.md](./recipes.md).

## local-backend

`local-backend` is the local Node HTTP mock backend in `tools/local-backend` for OAuth sessions, the shared app and workspace catalog, widget release records, and persisted user state.
It serves JSON endpoints under `/api` on port `4400`, stores state in `tmp/local-backend/state.json`, sets an HttpOnly session cookie, scopes user state to the authenticated persona, validates app categories against `configuration/app-categories.json` and exposes them at `GET /api/app-categories`, seeds the shared catalog from built-in records and reviewed app seeds under `configuration/apps/<slug>/app.json`, and seeds release descriptors, environment pointers, catalogue snapshots and availability records from `configuration/releases`, `configuration/environments` and `configuration/host`.
`npx nx run local-backend:serve` starts the backend and builds the Node date-service entry first; `showcase:local` proxies `/api` to it, and `npx nx run local-backend:test` runs the backend unit and route tests.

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
- `tools/local-backend/catalog/catalog-apps.mjs` - shared catalog app lookup for release catalogue filtering.
- `tools/local-backend/widget-lifecycle.mjs` - public facade for widget usage state and lifecycle report construction.
- `tools/local-backend/widget-lifecycle/widget-usage-state.mjs`, `widget-lifecycle/widget-references.mjs` and `widget-lifecycle/widget-lifecycle-report.mjs` - usage aggregates, saved placement references, retirement blockers and report assembly.
- `tools/local-backend/widget-lifecycle/widget-usage-state.test.mjs`, `widget-lifecycle-report.test.mjs` and `widget-references.test.mjs` - usage state, lifecycle report and reference tests.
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
- `tools/local-backend/docs/local-backend.md` and `recipes.md` - endpoints, shared app catalog, catalogue snapshots, state file, fixture recipes, access rules, commands, options and devcontainer requirements.
- `configuration/app-categories.json` - canonical app category registry, default category and category-to-accent palette mapping.
- `configuration/apps/<slug>/app.json` - reviewed app seeds loaded into the shared catalog.
- `configuration/host/runtime-profile.json`, `configuration/releases/<project-id>/<release-id>.json` and `configuration/environments/<environment>/pointers.json` - host compatibility profile, immutable release descriptors and seeded environment pointers.
