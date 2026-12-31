# Local Backend

`local-backend` is a local HTTP mock backend for showcase OAuth sessions, the shared app and workspace catalog, and persisted per-user state.
It runs on port `4400` and stores state in `tmp/local-backend/state.json`.
All shared records and per-user state live in that backend state file rather than in browser storage.
HTTP routes are listed in [local-backend-endpoints.md](./local-backend-endpoints.md), and shared catalog, composition, publication, and release record semantics live in [shared-catalog.md](./shared-catalog.md).

## Behavior

1. [server.mjs](../server.mjs) boots the server and listens on the configured port.
2. [http/request-handler.mjs](../http/request-handler.mjs) resolves CORS preflight, matches static and `:param` routes, validates sessions with [auth/mock-oauth.mjs](../auth/mock-oauth.mjs), and converts errors into JSON responses.
3. [auth/oauth-routes.mjs](../auth/oauth-routes.mjs) owns `/api/health` and the `/api/oauth/*` routes, including session cookies.
4. [catalog/catalog-routes.mjs](../catalog/catalog-routes.mjs), [catalog/app-category-routes.mjs](../catalog/app-category-routes.mjs), [catalog/catalog-app-routes.mjs](../catalog/catalog-app-routes.mjs), [catalog/catalog-workspace-routes.mjs](../catalog/catalog-workspace-routes.mjs) and [catalog/catalog-route-helpers.mjs](../catalog/catalog-route-helpers.mjs) own the `/api/apps`, `/api/app-categories` and workspace catalog routes, capability checks, visibility filtering and cascade cleanup.
5. [composition/composition-routes.mjs](../composition/composition-routes.mjs) is the declarative route table for access-filtered `/api/compositions` reads and exports, revision-checked writes and imports, environment publication routes and access-filtered `/api/catalogues/:environment/search`; [composition/composition-authoring-handlers.mjs](../composition/composition-authoring-handlers.mjs) and [composition/composition-publication-handlers.mjs](../composition/composition-publication-handlers.mjs) own the named handlers, [composition/composition-visibility.mjs](../composition/composition-visibility.mjs) filters definitions by session access, [composition/composition-route-helpers.mjs](../composition/composition-route-helpers.mjs) owns route context, payload, result and catalogue snapshot helpers, [composition-state.mjs](../composition-state.mjs) is the facade over [composition/composition-records.mjs](../composition/composition-records.mjs), [composition/composition-authorization.mjs](../composition/composition-authorization.mjs), [composition/composition-write-pipeline.mjs](../composition/composition-write-pipeline.mjs), [composition/composition-import.mjs](../composition/composition-import.mjs), [composition/composition-publish.mjs](../composition/composition-publish.mjs) and [composition/composition-publish-rules.mjs](../composition/composition-publish-rules.mjs) for workflow maintainer checks, record access, shared write and import updates, publish validation and publication records, [composition/composition-search.mjs](../composition/composition-search.mjs) owns catalogue search filtering, and [compositions.mjs](../compositions.mjs) seeds and normalizes shared composition fixtures and publications from `configuration/apps/<workflow-id>/composition.json`.
6. [catalog/project-routes.mjs](../catalog/project-routes.mjs) exposes authenticated project summaries with per-session workflow maintainer flags from `configuration/projects`.
7. [release/release-routes.mjs](../release/release-routes.mjs) is the declarative route table for release descriptor reads and registration, environment pointer reads, promotion, rollback and availability routes, and access-filtered `/api/catalogues/:environment` snapshots; [release/release-query-handlers.mjs](../release/release-query-handlers.mjs) and [release/release-authoring-handlers.mjs](../release/release-authoring-handlers.mjs) own the named route handlers, and [release/release-route-helpers.mjs](../release/release-route-helpers.mjs) owns route context, payload, result and disabled-widget helpers, while [releases.mjs](../releases.mjs) is the facade over [release/release-seed-state.mjs](../release/release-seed-state.mjs), [release/release-record-normalizers.mjs](../release/release-record-normalizers.mjs), [release/release-catalogue-normalizer.mjs](../release/release-catalogue-normalizer.mjs) and [release/release-state-normalization.mjs](../release/release-state-normalization.mjs) for seeding and resetting release descriptors, pointers, catalogue snapshots, disabled widgets and release audit records from `configuration/releases`, `configuration/environments` and `configuration/host`, normalizing stored release records and snapshots, and orchestrating release-state normalization.
8. [auth/user-routes.mjs](../auth/user-routes.mjs) owns the `/api/me/*` routes, capability checks, and user-state persistence.
9. [catalog.mjs](../catalog.mjs) is the facade over [catalog/catalog-category-registry.mjs](../catalog/catalog-category-registry.mjs), [catalog/catalog-values.mjs](../catalog/catalog-values.mjs), [catalog/catalog-input-normalizers.mjs](../catalog/catalog-input-normalizers.mjs) and [catalog/catalog-stored-normalizers.mjs](../catalog/catalog-stored-normalizers.mjs) for loading the canonical app category registry from `configuration/app-categories.json`, generating unique immutable slugs and workspace keys, creating default workspaces for new apps, validating and normalizing app and workspace payloads, and normalizing stored apps and workspaces while canonicalizing legacy stored categories to canonical labels or the default category without dropping apps.
10. [normalizers.mjs](../normalizers.mjs) is the facade over [normalizers/normalizers-preferences.mjs](../normalizers/normalizers-preferences.mjs), [normalizers/normalizers-workspace.mjs](../normalizers/normalizers-workspace.mjs), [normalizers/normalizers-widget-state.mjs](../normalizers/normalizers-widget-state.mjs), [normalizers/normalizers-widget-collapse.mjs](../normalizers/normalizers-widget-collapse.mjs) and [normalizers/normalizers-user.mjs](../normalizers/normalizers-user.mjs), with shared guards in [normalizers/normalizer-primitives.mjs](../normalizers/normalizer-primitives.mjs), for validating and normalizing preference, workspace widget, widget state, collapsed widget, app channel and user app favourite payloads.
11. [http/http.mjs](../http/http.mjs) provides JSON responses, CORS headers, cookie parsing, session cookies, and bounded JSON body reading.
12. [auth/mock-oauth.mjs](../auth/mock-oauth.mjs), [auth/mock-identity.mjs](../auth/mock-identity.mjs), [auth/access-policy.mjs](../auth/access-policy.mjs), [auth/access-rules.mjs](../auth/access-rules.mjs), and [auth/access-policy-routes.mjs](../auth/access-policy-routes.mjs) own OAuth codes, session validation, personas, fixture teams, role capabilities, persisted access policy normalization and evaluation, and admin policy routes.
13. Authorization and token exchange create an opaque session reference in an HttpOnly `showcase_mock_session` cookie, and the token response also returns the opaque session reference when the client requests the cross-origin bearer fallback with `X-Showcase-Session-Mode: bearer`.
    Access policy state is normalized with sessions, catalog, compositions, releases, and per-user state; `GET/PUT/DELETE /api/access-policies` are listed in [local-backend-endpoints.md](./local-backend-endpoints.md).
14. [state/state-store.mjs](../state/state-store.mjs), [state/state-normalization.mjs](../state/state-normalization.mjs) and [state/legacy-state-migration.mjs](../state/legacy-state-migration.mjs) load and save sessions, the shared catalog, shared compositions and publications, release records and per-user state with atomic serialized JSON writes, seed catalog, compositions, publications and release fixtures, and migrate saved grid state, created apps and workspace metadata.
15. Composition writes, imports and publications validate against the current app catalog, the project registry and a data-only widget metadata catalogue read from widget metadata files without executing remote code; publications validate against the candidate environment catalogue snapshot and session access.
16. Release descriptor validation checks project ownership, widget metadata, immutable remote-entry paths, approved origins, host-contract ranges, required singleton versions, message catalogs and registered integration-suite evidence without executing remotes.
17. User state endpoints require a valid session cookie or `Authorization: Bearer <session>` header and scope data to the authenticated user ID.
18. Catalog endpoints require an authenticated session and filter hidden apps and workspaces from `GET /api/apps`; mutation endpoints require the matching capability and return HTTP `403` otherwise.
19. Request errors return JSON `{ "error": "..." }` with 400, 401, 403, 404, 409, 413, or 500 status codes, plus a `details` array when a validation or publication step records multiple errors.
20. [widget-lifecycle/widget-lifecycle-routes.mjs](../widget-lifecycle/widget-lifecycle-routes.mjs) exposes the authenticated widget lifecycle report joined from inventory, domain groups, project ownership, lifecycle records, releases, compositions, saved placements and aggregate usage, and accepts host-side widget usage events through the [widget-lifecycle.mjs](../widget-lifecycle.mjs) facade over [widget-lifecycle/widget-usage-state.mjs](../widget-lifecycle/widget-usage-state.mjs), [widget-lifecycle/widget-references.mjs](../widget-lifecycle/widget-references.mjs) and [widget-lifecycle/widget-lifecycle-report.mjs](../widget-lifecycle/widget-lifecycle-report.mjs); lifecycle records live in `configuration/widgets/<widget-type>.json`, not in backend state.

`GET /api/admin/oauth/tokens` requires an authenticated `workspace-admin` session, rejects non-admin sessions with `403`, and returns the current session's `tokenType`, `sessionToken`, `accessToken`, `expiresAt`, `clientId`, and `userId` with `no-store` caching, or `404` when token details are unavailable for that session.

Internal modules are grouped by concern into `auth/`, `catalog/`, `composition/`, `http/`, `normalizers/`, `release/`, `state/` and `widget-lifecycle/`, while `server.mjs` is the entrypoint and `catalog.mjs`, `compositions.mjs`, `composition-state.mjs`, `normalizers.mjs`, `releases.mjs` and `widget-lifecycle.mjs` remain package-root facades.
Each directory has a purpose document: [auth.md](./auth.md), [catalog.md](./catalog.md), [composition.md](./composition.md), [http.md](./http.md), [normalizers.md](./normalizers.md), [release.md](./release.md), [state.md](./state.md) and [widget-lifecycle.md](./widget-lifecycle.md).

## Commands

Start the backend on port `4400`:

```sh
npx nx run local-backend:serve
npx nx run local-backend:test
```

Showcase local development proxies `/api` to this server through [proxy.local.config.cjs](../../../apps/showcase/proxy.local.config.cjs).
Playwright reuses running local servers when `CI` is not set; run `npm run stop:local` after changing backend code, seeds, compositions or release fixtures before running `npm run test:visual` or `npm run test:release`.
The release smoke suite `tests/release/release-catalogue.spec.ts` runs through `npm run test:release` against a dedicated `tmp/playwright-release/state.json` state file and resets the seeded release records with `POST /api/dev/reset`.

## Roles and capabilities

Each mock persona has a workspace role.
The session response includes the role and computed capabilities so the client does not check group or role names in components.
Only the `workspace-admin` role grants `manageWidgets`, `manageWorkspaces`, `manageApps`, `manageAccess`, and `switchAppChannel`; `workspace-member` and `workspace-viewer` receive all five capabilities as `false`.
The backend rejects workspace widget writes without `manageWidgets`, app catalog writes without `manageApps`, workspace catalog writes without `manageWorkspaces`, access policy reads and writes without `manageAccess`, and app channel writes without `switchAppChannel` with HTTP `403`.
Favourite app writes at `/api/me/apps` require an authenticated session but no workspace capability.
App channel payloads map each app ID to `{ "kind": "private" }` or `{ "kind": "shared", "color": "red" | "amber" | "green" | "blue" | "violet" }`; the runtime channel key resolves private selections to `private:<appId>:<workspaceId>` per workspace and keeps shared colour channels app-wide.
Access policies are persisted in `state.accessPolicies` with `visible`, `readOnly`, `locked`, and `hidden` levels, role and group targeting, optional `visibleTo` allowlists, and optional global widget policies; `GET/PUT/DELETE /api/access-policies` require `manageAccess` and use optimistic revisions. See [recipes.md](./recipes.md) and [access-rules.md](../../../apps/showcase/docs/access-rules.md).
Widget state payloads map encoded widget state keys to `{ "schemaVersion": number, "state": object }` snapshots; each user's state includes a `widgetState` object.
`normalizeWidgetState` rejects keys longer than 512 characters, snapshots whose `schemaVersion` is not a finite number or whose `state` is not an object, snapshot entries over 200,000 UTF-8 bytes, and payloads over 2,000,000 UTF-8 bytes with `400` or `413` responses.
Widget state writes require an authenticated session but no workspace capability; each widget owns and validates its state schema, and the backend stores opaque snapshots.
Legacy `gridState` entries are copied into `widgetState` during user-state normalization; existing grid keys keep the same encoded four-segment shape.
Removing a widget prunes all of its widget state keys on the client before the full map is saved; the backend stores the map as sent.

## Options

- `--port=<port>` or `LOCAL_BACKEND_PORT` changes the port from the `localBackend` value in `tools/ports/ports.json`.
- `LOCAL_BACKEND_ALLOWED_ORIGINS` adds comma-separated origins to the localhost CORS allowlist, for example the GitHub Pages origin used by a deployed Showcase; localhost origins are always allowed.
- CORS responses include private-network preflight permission so an HTTPS GitHub Pages Showcase can call the local backend.
- `LOCAL_BACKEND_STATE_FILE` changes the state file path; relative paths resolve from the workspace root.
- Delete the state file and restart the backend, or send `POST /api/dev/reset`, to reset stored sessions and user state and reseed the shared catalog from [app-catalog.seed.mjs](../catalog/app-catalog.seed.mjs), access policies from [access-policy.mjs](../auth/access-policy.mjs), shared compositions and publications from [compositions.mjs](../compositions.mjs), and release state from [releases.mjs](../releases.mjs).

## Devcontainer

`.devcontainer/devcontainer.json` forwards port `4400` with the other workspace ports from `tools/ports/ports.json`.
`npx nx run ports:sync-devcontainer` adds missing forwarded ports and `npx nx run ports:check` verifies the port assignments.
Rebuild or reopen the devcontainer after changing `forwardPorts`, or add the port in the editor Ports view.
