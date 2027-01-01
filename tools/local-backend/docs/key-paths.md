# Local Backend Key Paths

This document lists the key files, modules, tests, configuration fixtures, and docs for the local backend.
Backend behavior, endpoints, shared records, and recipes live in [local-backend.md](./local-backend.md), [local-backend-endpoints.md](./local-backend-endpoints.md), [shared-catalog.md](./shared-catalog.md), and [recipes.md](./recipes.md).

## local-backend

`local-backend` is the local Node HTTP mock backend in `tools/local-backend` for OAuth sessions, the shared app and workspace catalog, widget release records, and persisted user state.
It serves JSON endpoints under `/api` on port `4400`, stores state in `tmp/local-backend/state.json`, sets an HttpOnly session cookie, scopes user state to the authenticated persona, validates app categories against `configuration/app-categories.json` and exposes them at `GET /api/app-categories`, seeds the shared catalog from reviewed app seeds under `configuration/apps/<slug>/app.json`, and seeds release descriptors, environment pointers, catalogue snapshots and availability records from `configuration/releases`, `configuration/environments` and `configuration/host`.
`npx nx run local-backend:serve` starts the backend and builds the Node date-service entry first; `showcase:local` proxies `/api` to it, and `npx nx run local-backend:test` runs the backend unit and route tests.

Key paths:

- `tools/local-backend/server.mjs` - startup entry point and port parsing.
- `tools/local-backend/http/request-handler.mjs` - CORS, route matching with path parameters, session lookup, and error handling.
- `tools/local-backend/http/http.mjs` - JSON responses, CORS headers, cookies, and body reading.
- `tools/local-backend/auth/oauth/mock-identity.mjs`, `auth/oauth/mock-oauth.mjs` and `auth/oauth/oauth-routes.mjs` - mock personas, capabilities, OAuth flow and health/OAuth routes.
- `tools/local-backend/auth/access-policy/model.mjs`, `features.mjs`, `evaluation.mjs`, `feature-evaluation.mjs`, `state.mjs` and `routes.mjs` - access policy schema, widget feature validation and evaluation, seeded and persisted state, and admin policy routes.
- `tools/local-backend/auth/user/user-routes.mjs` - authenticated user state routes, including `/api/me/widget-state` and `/api/me/apps` favourites, capability checks, and feature-gated widget-state handling.
- `tools/local-backend/features/widget-features.mjs`, `widget-feature-state.mjs` and `widget-features.test.mjs` - gated widget-state registry, key parsing, read filtering, write validation, and tests.
- `tools/local-backend/catalog/seed.mjs` - seeded app and workspace catalog records.
- `tools/local-backend/catalog/values.mjs` - category registry loading and stored category canonicalization, icon tone and layout-mode checks, kebab-case slug and workspace-key helpers, app workspace IDs and default workspace creation.
- `tools/local-backend/catalog/normalizers.mjs` - app and workspace payload normalizers and stored app and workspace normalizers.
- `tools/local-backend/catalog/route-helpers.mjs`, `app-routes.mjs`, `workspace-routes.mjs`, `category-routes.mjs` and `routes.mjs` - capability checks, visibility filtering, lookup and cleanup helpers plus catalog route handlers and composition.
- `tools/local-backend/catalog.mjs` - package-root facade for catalog values and normalizers.
- `tools/local-backend/catalog/app-categories.test.mjs`, `values.test.mjs`, `input-normalizers.test.mjs` and `stored-normalizers.test.mjs` - category registry route and canonicalization tests plus catalog value, input normalizer and stored normalizer tests.
- `tools/local-backend/normalizers/user.mjs`, `widgets.mjs` and `workspace-widgets.mjs` - preference, app channel, favourite app, widget state, collapsed widget and workspace widget payload normalization.
- `tools/local-backend/normalizers/widgets.test.mjs` and `workspace-widgets.test.mjs` - per-user payload normalization tests.
- `tools/local-backend/release/seed-state.mjs`, `normalizers.mjs` and `state-normalization.mjs` - release descriptor, pointer, catalogue snapshot, disabled widget and audit seeding, reset and stored-state normalization.
- `tools/local-backend/release/routes.mjs`, `query-handlers.mjs`, `authoring-handlers.mjs` and `route-helpers.mjs` - declarative release route table, named query and authoring handlers, and shared route helpers.
- `tools/local-backend/release/releases.test.mjs` plus `record-normalizers.test.mjs`, `catalogue-normalizer.test.mjs`, `routes.test.mjs`, `query-handlers.test.mjs`, `registration-handlers.test.mjs`, `pointer-handlers.test.mjs` and `availability-handlers.test.mjs`, with shared route fixtures in `test-helpers.mjs` - release seeding, stored record normalization, catalogue snapshot, route table, query handler and authoring handler tests.
- `tools/local-backend/state/store.mjs` and `state/normalization.mjs` - atomic serialized JSON state persistence, default user state and full state normalization.
- `tools/local-backend/widget-lifecycle/usage-state.mjs`, `report.mjs` and `routes.mjs` - usage aggregates, saved placement references, retirement blockers, report assembly and lifecycle routes.
- `tools/local-backend/widget-lifecycle/usage-state.test.mjs`, `references.test.mjs` and `report.test.mjs` - usage state, lifecycle report and reference tests.
- `tools/local-backend/project.json` - `serve` and `test` targets; `serve` depends on `date-service:node-build`.
- `tools/local-backend/docs/local-backend.md` and `recipes.md` - endpoints, shared app catalog, catalogue snapshots, state file, fixture recipes, access rules, commands, options and devcontainer requirements.
- `configuration/app-categories.json` - canonical app category registry, default category and category-to-accent palette mapping.
- `configuration/apps/<slug>/app.json` - reviewed app seeds loaded into the shared catalog.
- `configuration/host/runtime-profile.json`, `configuration/releases/<project-id>/<release-id>.json` and `configuration/environments/<environment>/pointers.json` - host compatibility profile, immutable release descriptors and seeded environment pointers.
