# Local Backend

`local-backend` is a local HTTP mock backend for showcase OAuth sessions, the shared app and workspace catalog, and persisted per-user state.
It runs on port `4400` and stores state in `tmp/local-backend/state.json`.
All shared records and per-user state live in that backend state file rather than in browser storage.
HTTP routes are listed in [local-backend-endpoints.md](./local-backend-endpoints.md), and shared catalog, catalogue snapshot, and release record semantics live in [shared-catalog.md](./shared-catalog.md).

## Behavior

1. [server.mjs](../server.mjs) boots the server and listens on the configured port.
2. [http/request-handler.mjs](../http/request-handler.mjs) resolves CORS preflight, matches static and `:param` routes, validates sessions with [auth/oauth/mock-oauth.mjs](../auth/oauth/mock-oauth.mjs), and converts errors into JSON responses.
3. [auth/oauth/oauth-routes.mjs](../auth/oauth/oauth-routes.mjs) owns `/api/health` and the `/api/oauth/*` routes, including session cookies.
4. [catalog/routes.mjs](../catalog/routes.mjs) composes [catalog/category-routes.mjs](../catalog/category-routes.mjs), [catalog/app-routes.mjs](../catalog/app-routes.mjs) and [catalog/workspace-routes.mjs](../catalog/workspace-routes.mjs) with [catalog/route-helpers.mjs](../catalog/route-helpers.mjs) for `/api/apps`, `/api/app-categories`, capability checks, visibility filtering and cascade cleanup.
5. [release/routes.mjs](../release/routes.mjs) is the declarative route table for release descriptor reads and registration, environment pointer reads, promotion, rollback and availability routes, and access-filtered `/api/catalogues/:environment` snapshots; [release/query-handlers.mjs](../release/query-handlers.mjs) and [release/authoring-handlers.mjs](../release/authoring-handlers.mjs) own the named route handlers, [release/route-helpers.mjs](../release/route-helpers.mjs) owns route context, payload, result and disabled-widget helpers, and [release/seed-state.mjs](../release/seed-state.mjs), [release/normalizers.mjs](../release/normalizers.mjs) and [release/state-normalization.mjs](../release/state-normalization.mjs) seed, normalize and reset release records.
6. [auth/user/user-routes.mjs](../auth/user/user-routes.mjs) owns the `/api/me/*` routes, capability checks, and user-state persistence.
7. [catalog.mjs](../catalog.mjs) is the package-root facade over [catalog/values.mjs](../catalog/values.mjs) and [catalog/normalizers.mjs](../catalog/normalizers.mjs) for loading the canonical app category registry from `configuration/app-categories.json`, generating unique immutable slugs and workspace keys, creating default workspaces for new apps, validating and normalizing app and workspace payloads, and normalizing stored apps and workspaces while canonicalizing stored categories to canonical labels or the default category without dropping apps.
8. [normalizers/user.mjs](../normalizers/user.mjs), [normalizers/widgets.mjs](../normalizers/widgets.mjs) and [normalizers/workspace-widgets.mjs](../normalizers/workspace-widgets.mjs), with shared guards in [tools/shared/validation/validation.mjs](../../../tools/shared/validation/validation.mjs), validate and normalize preference, workspace widget, widget state, collapsed widget, app channel and user app favourite payloads.
9. [http/http.mjs](../http/http.mjs) provides JSON responses, CORS headers, cookie parsing, session cookies, and bounded JSON body reading.
10. [auth/oauth/mock-oauth.mjs](../auth/oauth/mock-oauth.mjs), [auth/oauth/mock-identity.mjs](../auth/oauth/mock-identity.mjs), [auth/access-policy/model.mjs](../auth/access-policy/model.mjs), [auth/access-policy/evaluation.mjs](../auth/access-policy/evaluation.mjs), [auth/access-policy/state.mjs](../auth/access-policy/state.mjs) and [auth/access-policy/routes.mjs](../auth/access-policy/routes.mjs) own OAuth codes, session validation, personas, fixture teams, role capabilities, persisted access policy normalization and evaluation, and admin policy routes.
11. Authorization and token exchange create an opaque session reference in an HttpOnly `showcase_mock_session` cookie, and the token response also returns the opaque session reference when the client requests the cross-origin bearer fallback with `X-Showcase-Session-Mode: bearer`.
    Access policy state is normalized with sessions, catalog, releases, and per-user state; `GET/PUT/DELETE /api/access-policies` are listed in [local-backend-endpoints.md](./local-backend-endpoints.md).
12. [state/store.mjs](../state/store.mjs) and [state/normalization.mjs](../state/normalization.mjs) load and save sessions, the shared catalog, release records and per-user state with atomic serialized JSON writes and seed catalog, access policy, release and widget usage records.
13. Release descriptor validation checks project ownership, widget metadata, immutable remote-entry paths, approved origins, host-contract ranges, required singleton versions, message catalogs and registered integration-suite evidence without executing remote code.
14. User state endpoints require a valid session cookie or `Authorization: Bearer <session>` header and scope data to the authenticated user ID.
15. Catalog endpoints require an authenticated session and filter hidden apps and workspaces from `GET /api/apps`; mutation endpoints require the matching capability and return HTTP `403` otherwise.
16. Request errors return JSON `{ "error": "..." }` with 400, 401, 403, 404, 409, 413, or 500 status codes, plus a `details` array when a validation or publication step records multiple errors.
17. [widget-lifecycle/routes.mjs](../widget-lifecycle/routes.mjs) exposes the authenticated widget lifecycle report joined from inventory, domain groups, project ownership, lifecycle records, releases, saved placements and aggregate usage, and accepts host-side widget usage events through [widget-lifecycle/usage-state.mjs](../widget-lifecycle/usage-state.mjs) and [widget-lifecycle/report.mjs](../widget-lifecycle/report.mjs); lifecycle records live in `configuration/widgets/<widget-type>.json`, not in backend state.

`GET /api/admin/oauth/tokens` requires an authenticated `workspace-admin` session, rejects non-admin sessions with `403`, and returns the current session's `tokenType`, `sessionToken`, `accessToken`, `expiresAt`, `clientId`, and `userId` with `no-store` caching, or `404` when token details are unavailable for that session.

Internal modules are grouped by concern into `auth/` (`oauth/`, `access-policy/`, `user/`), `catalog/`, `features/`, `http/`, `normalizers/`, `release/`, `state/` and `widget-lifecycle/`. `server.mjs` is the only package-root entrypoint, while [catalog.mjs](../catalog.mjs) remains a documented public facade.
Each directory has a purpose document: [auth.md](./auth.md), [catalog.md](./catalog.md), [http.md](./http.md), [normalizers.md](./normalizers.md), [release.md](./release.md), [state.md](./state.md) and [widget-lifecycle.md](./widget-lifecycle.md); `features/` is covered by `widget-features.mjs`, `widget-feature-state.mjs` and their tests.

## Commands

Start the backend on port `4400`:

```sh
npx nx run local-backend:serve
npx nx run local-backend:test
```

Showcase local development proxies `/api` to this server through [proxy.local.config.cjs](../../../apps/showcase/proxy.local.config.cjs).
Playwright reuses running local servers when `CI` is not set; run `npm run stop:local` after changing backend code, seeds, release fixtures or widget inventory before running `npm run test:visual` or `npm run test:release`.
The release smoke suite `tests/release/release-catalogue.spec.ts` runs through `npm run test:release` against a dedicated `tmp/playwright-release/state.json` state file and resets the seeded release records with `POST /api/dev/reset`.

## Roles and capabilities

Each mock persona has a workspace role.
The session response includes the role and computed capabilities so the client does not check group or role names in components.
The mock backend exposes an `admin` persona with the `workspace-admin` role, which grants `manageWidgets`, `manageWorkspaces`, `manageApps`, `manageAccess`, and `switchAppChannel`, and a `tester` persona with the `tester` role in `team-core`, which grants none of the five capabilities; unknown roles receive all five capabilities as `false`.
The backend rejects app catalog writes without `manageApps`, workspace catalog writes without `manageWorkspaces`, access policy reads and writes without `manageAccess`, and app channel writes without `switchAppChannel` with HTTP `403`.
Workspace layout writes at `/api/me/workspace-widgets` require an authenticated session only, so default placements persist for every user and widget feature enforcement can resolve placement widget types.
Favourite app writes at `/api/me/apps` require an authenticated session but no workspace capability.
App channel payloads map each app ID to `{ "kind": "private" }` or `{ "kind": "shared", "color": "red" | "amber" | "green" | "blue" | "violet" }`; the runtime channel key resolves private selections to `private:<appId>:<workspaceId>` per workspace and keeps shared colour channels app-wide.
Access policies are persisted in `state.accessPolicies` with `visible`, `readOnly`, `locked`, and `hidden` levels, role and group targeting, optional `visibleTo` allowlists, optional widget `features` policies with enabled and CRUD action allowlists, and optional global widget policies; `GET/PUT/DELETE /api/access-policies` require `manageAccess` and use optimistic revisions. See [recipes.md](./recipes.md) and [access-rules.md](../../../apps/showcase/docs/access-rules.md).
Widget state payloads map encoded widget state keys to `{ "schemaVersion": number, "state": object }` snapshots; each user's state includes a `widgetState` object.
`normalizeWidgetState` rejects keys longer than 512 characters, snapshots whose `schemaVersion` is not a finite number or whose `state` is not an object, snapshot entries over 200,000 UTF-8 bytes, and payloads over 2,000,000 UTF-8 bytes with `400` or `413` responses.
Widget state writes require an authenticated session and feature permissions for registered gated slices; unregistered slices remain opaque, and each widget owns and validates its own state schema.
[features/widget-features.mjs](../features/widget-features.mjs) registers feature-gated state slices, strips gated slices from `GET /api/me/widget-state` when the feature is disabled or read is denied, and validates create, update, delete, and cleanup changes on `PUT /api/me/widget-state`.
Placement cleanup that removes every state slice for a widget instance is allowed regardless of delete permission, while removing only a gated slice requires delete permission.
Removing a widget prunes all of its widget state keys on the client before the full map is saved; the backend validates gated changes before storing the map.

## Options

- `--port=<port>` or `LOCAL_BACKEND_PORT` changes the port from the `localBackend` value in `tools/ports/ports.json`.
- `LOCAL_BACKEND_ALLOWED_ORIGINS` adds comma-separated origins to the localhost CORS allowlist, for example the GitHub Pages origin used by a deployed Showcase; localhost origins are always allowed.
- CORS responses include private-network preflight permission so an HTTPS GitHub Pages Showcase can call the local backend.
- `LOCAL_BACKEND_STATE_FILE` changes the state file path; relative paths resolve from the workspace root.
- Delete the state file and restart the backend, or send `POST /api/dev/reset`, to reset stored sessions and user state and reseed the shared catalog from [catalog/seed.mjs](../catalog/seed.mjs), access policies from [auth/access-policy/state.mjs](../auth/access-policy/state.mjs), and release state from [release/seed-state.mjs](../release/seed-state.mjs).

## Devcontainer

`.devcontainer/devcontainer.json` forwards port `4400` with the other workspace ports from `tools/ports/ports.json`.
`npx nx run ports:sync-devcontainer` adds missing forwarded ports and `npx nx run ports:check` verifies the port assignments.
Rebuild or reopen the devcontainer after changing `forwardPorts`, or add the port in the editor Ports view.
