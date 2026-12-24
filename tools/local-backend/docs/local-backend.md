# Local Backend

`local-backend` is a local HTTP mock backend for showcase OAuth sessions, the shared app and workspace catalog, and persisted per-user state.
It runs on port `4400` and stores state in `tmp/local-backend/state.json`.
It is the replacement for browser `localStorage` persistence.

## Behavior

1. [server.mjs](../server.mjs) boots the server and listens on the configured port.
2. [request-handler.mjs](../request-handler.mjs) resolves CORS preflight, matches static and `:param` routes, validates sessions with [mock-oauth.mjs](../mock-oauth.mjs), and converts errors into JSON responses.
3. [oauth-routes.mjs](../oauth-routes.mjs) owns `/api/health` and the `/api/oauth/*` routes, including session cookies.
4. [catalog-routes.mjs](../catalog-routes.mjs) owns the `/api/apps` app and workspace catalog routes, capability checks, session visibility filtering, and cascade cleanup of per-user state.
5. [composition-routes.mjs](../composition-routes.mjs) owns access-filtered `/api/compositions` reads and revision-checked writes, while [compositions.mjs](../compositions.mjs) seeds and normalizes shared composition fixtures from `configuration/apps/<workflow-id>/composition.json`.
6. [user-routes.mjs](../user-routes.mjs) owns the `/api/me/*` routes, capability checks, and user-state persistence.
7. [catalog.mjs](../catalog.mjs) validates and normalizes app and workspace payloads, generates unique immutable slugs and workspace keys, and creates default workspaces for new apps.
8. [normalizers.mjs](../normalizers.mjs) validates and normalizes preference, workspace widget, widget state, app channel, and user app favourite payloads.
9. [http.mjs](../http.mjs) provides JSON responses, CORS headers, cookie parsing, session cookies, and bounded JSON body reading.
10. [mock-oauth.mjs](../mock-oauth.mjs) owns personas, roles, role capabilities, access rules, authorization codes, session validation, and effective access computation.
11. Authorization and token exchange create an opaque session reference in an HttpOnly `showcase_mock_session` cookie, and the token response also returns the opaque session reference when the client requests the cross-origin bearer fallback with `X-Showcase-Session-Mode: bearer`.
12. [state-store.mjs](../state-store.mjs) loads and saves sessions, the shared catalog, shared compositions, and per-user state with atomic, serialized JSON file writes; it seeds the catalog from [app-catalog.seed.mjs](../app-catalog.seed.mjs), seeds compositions from [compositions.mjs](../compositions.mjs), migrates legacy `gridState` entries into `widgetState`, and migrates legacy per-user created apps and workspace metadata into the catalog during state normalization.
13. Composition writes validate against the current app catalog, the project registry and a data-only widget metadata catalogue read from widget metadata files without executing remote code.
14. User state endpoints require a valid session cookie or `Authorization: Bearer <session>` header and scope data to the authenticated user ID.
15. Catalog endpoints require an authenticated session and filter hidden apps and workspaces from `GET /api/apps`; mutation endpoints require the matching capability and return HTTP `403` otherwise.
16. Request errors return JSON `{ "error": "..." }` with 400, 401, 403, 404, 409, 413, or 500 status codes.

## Endpoints

| Method | Path                                        | Purpose                                                                                                              |
| ------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/health`                               | Health check                                                                                                         |
| GET    | `/api/oauth/personas`                       | Mock personas for the authorize screen                                                                               |
| POST   | `/api/oauth/authorize`                      | Validate an authorization request and return a code                                                                  |
| POST   | `/api/oauth/token`                          | Verify PKCE, create a session, and set the session cookie                                                            |
| GET    | `/api/oauth/session`                        | Validate the session cookie and return user, role, capabilities, groups, and access                                  |
| POST   | `/api/oauth/revoke`                         | Revoke the session and clear the cookie                                                                              |
| GET    | `/api/apps`                                 | Read visible catalog apps with their nested workspaces for the signed-in session                                     |
| POST   | `/api/apps`                                 | Create a managed app with a default workspace; requires `manageApps`; returns `201`                                  |
| PUT    | `/api/apps/:appId`                          | Update app metadata without changing its slug; requires `manageApps`                                                 |
| DELETE | `/api/apps/:appId`                          | Delete an app and its workspaces and prune dependent user state; requires `manageApps`                               |
| POST   | `/api/apps/:appId/workspaces`               | Add a catalog workspace keyed from its label; requires `manageWorkspaces`; returns `201`                             |
| PUT    | `/api/apps/:appId/workspaces/:workspaceKey` | Update workspace metadata without changing its key; requires `manageWorkspaces`                                      |
| DELETE | `/api/apps/:appId/workspaces/:workspaceKey` | Delete a workspace and prune dependent user state; requires `manageWorkspaces`; returns `409` for the last workspace |
| GET    | `/api/compositions`                         | Read access-filtered shared composition definitions for the signed-in session                                        |
| GET    | `/api/compositions/:workflowId`             | Read one access-filtered shared composition definition or return `404`                                               |
| PUT    | `/api/compositions/:workflowId`             | Validate and save a composition with `expectedRevision`; requires `manageApps`; returns `409` for stale revisions    |
| GET    | `/api/me/preferences`                       | Read the signed-in user's design system preferences                                                                  |
| PUT    | `/api/me/preferences`                       | Save design system preferences                                                                                       |
| GET    | `/api/me/workspace-widgets`                 | Read the signed-in user's workspace widget map                                                                       |
| PUT    | `/api/me/workspace-widgets`                 | Save the workspace widget map; requires `manageWidgets`                                                              |
| GET    | `/api/me/app-channels`                      | Read the signed-in user's per-app channel selections                                                                 |
| PUT    | `/api/me/app-channels`                      | Save per-app channel selections; requires `switchAppChannel`                                                         |
| GET    | `/api/me/widget-state`                      | Read the signed-in user's persisted widget state snapshot map                                                        |
| PUT    | `/api/me/widget-state`                      | Save the widget state snapshot map                                                                                   |
| GET    | `/api/me/apps`                              | Read the signed-in user's favourite app IDs                                                                          |
| PUT    | `/api/me/apps`                              | Save the signed-in user's favourite app IDs                                                                          |
| POST   | `/api/dev/reset`                            | Clear sessions and user state, reseed the shared catalog and compositions, and save the state file                   |

## Commands

Start the backend on port `4400`:

```sh
npx nx run local-backend:serve
```

Showcase local development proxies `/api` to this server through [proxy.local.config.cjs](../../../apps/showcase/proxy.local.config.cjs).

## Shared app catalog

- Backend state stores the catalog at `catalog` as `{ seeded, apps }`, with each app owning its nested `workspaces`, `widgetTypes`, and timestamps.
- Seeded built-in apps have IDs `builtin:interopability-test`, `builtin:console-lab`, `builtin:orders`, and `builtin:ai-chat`, `origin: "builtin"`, and the workspace keys and initial widget placements defined in [app-catalog.seed.mjs](../app-catalog.seed.mjs).
- Reviewed app seeds under `configuration/apps/<workflow-id>/app.json` add `builtin:research-workspace` and `builtin:portfolio-desk` with their workspace `widgetTypes`, and are loaded into the same seeded catalog with timestamps and `origin: "builtin"`.
- Admin-created apps have IDs `managed:<uuid>` and `origin: "managed"`, and `POST /api/apps` automatically creates a default workspace with key `workspace` copied from the app name, icon, and description.
- App slugs are generated once from the app name with `uniqueSlug()` and stay immutable; workspace keys are generated once from the workspace label with `uniqueWorkspaceKey()` and stay immutable.
- App slugs and workspace keys are unique in their scope with numeric suffixes such as `-2` on collisions, and existing workspace keys and widget placements are preserved across metadata edits.
- App payloads require a non-empty name, category, and icon, a string description, an array of non-empty tags, and a valid icon tone; duplicate tags are removed case-insensitively.
- Workspace payloads require a non-empty label and icon, a string description, and optional badge text with a valid badge variant, and clearing the badge removes both badge and badge variant.
- `GET /api/apps` omits apps and workspaces that resolve to `hidden` for the session and keeps locked items for client decoration.
- Deleting an app removes the app and its workspaces and prunes every user's matching favourite app ID, app channel selection, workspace widget map entry, legacy workspace metadata entry, and widget state snapshot entries whose encoded app ID or workspace ID segments match.
- Deleting a workspace keeps at least one workspace per app, returns `409` for the last workspace, and prunes every user's matching workspace widget map entry, legacy workspace metadata entry, and widget state snapshot entries for that workspace.
- Legacy per-user `userApps.createdApps` become managed catalog apps with their existing IDs preserved, and legacy per-user `workspaceMetadata` overrides update the matching catalog workspace during state normalization; the legacy fields are removed from user state.
- Catalog changes require `manageApps` or `manageWorkspaces`; missing capabilities return `403`, unknown apps or workspaces return `404`, and invalid payloads or IDs return `400`.

## Shared compositions

- Shared composition definitions live in the top-level `compositions` state record as `{ seeded, definitions }`, separate from `catalog`, `users` and `sessions`; each definition stores `schemaVersion`, `workflowId`, `appId`, `ownerProjectId`, workspaces with stable placement IDs and layout, required message links, a monotonic `revision`, and `updatedAt`.
- Fixtures are read from `configuration/apps/<workflow-id>/composition.json` and seeded with revision `1`; `POST /api/dev/reset` and state normalization re-read fixtures deterministically.
- `GET /api/compositions` and `GET /api/compositions/:workflowId` omit definitions for hidden apps and hidden workspaces, and return `404` for hidden or unknown workflows.
- `PUT /api/compositions/:workflowId` requires `manageApps`, a matching `expectedRevision`, and a valid definition, rejects stale writes with `409`, unauthorized writers with `403`, and invalid payloads or references with `400` without partial changes.
- Validation checks app and workspace references against the catalog, widget types against the data-only widget metadata catalogue, owning projects against `configuration/projects`, placement IDs and 12-column layout bounds, and required message links against widget `publishes` and `subscribes` metadata.

## Roles and capabilities

Each mock persona has a workspace role.
The session response includes the role and computed capabilities so the client does not check group or role names in components.
Only the `workspace-admin` role grants `manageWidgets`, `manageWorkspaces`, `manageApps`, and `switchAppChannel`; `workspace-member` and `workspace-viewer` receive all four capabilities as `false`.
The backend rejects workspace widget writes without `manageWidgets`, app catalog writes without `manageApps`, workspace catalog writes without `manageWorkspaces`, and app channel writes without `switchAppChannel` with HTTP `403`.
Favourite app writes at `/api/me/apps` require an authenticated session but no workspace capability.
App channel payloads map each app ID to `{ "kind": "private" }` or `{ "kind": "shared", "color": "red" | "amber" | "green" | "blue" | "violet" }`; the runtime channel key always resolves private selections to `private:<appId>`.
Pilot access rules hide `builtin:portfolio-desk` from `showcase-viewers`, lock the `app:builtin:research-workspace:research` workspace for `showcase-viewers`, and hide the `credit-ratings` and `portfolio-exposure` widgets inside that workspace from `showcase-viewers`; legacy rules still key legacy demo IDs.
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
- Delete the state file and restart the backend, or send `POST /api/dev/reset`, to reset stored sessions and user state and reseed the shared catalog from [app-catalog.seed.mjs](../app-catalog.seed.mjs) and shared compositions from [compositions.mjs](../compositions.mjs).

## Devcontainer

`.devcontainer/devcontainer.json` forwards port `4400` with the other workspace ports from `tools/ports/ports.json`.
`npx nx run ports:sync-devcontainer` adds missing forwarded ports and `npx nx run ports:check` verifies the port assignments.
Rebuild or reopen the devcontainer after changing `forwardPorts`, or add the port in the editor Ports view.
