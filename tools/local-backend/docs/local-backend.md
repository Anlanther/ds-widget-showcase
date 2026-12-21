# Local Backend

`local-backend` is a local HTTP mock backend for showcase OAuth sessions and persisted user state.
It runs on port `4400` and stores state in `tmp/local-backend/state.json`.
It is the replacement for browser `localStorage` persistence.

## Behavior

1. [server.mjs](../server.mjs) boots the server and listens on the configured port.
2. [request-handler.mjs](../request-handler.mjs) resolves CORS preflight, matches routes, validates sessions with [mock-oauth.mjs](../mock-oauth.mjs), and converts errors into JSON responses.
3. [oauth-routes.mjs](../oauth-routes.mjs) owns `/api/health` and the `/api/oauth/*` routes, including session cookies.
4. [user-routes.mjs](../user-routes.mjs) owns the `/api/me/*` routes, capability checks, and user-state persistence.
5. [normalizers.mjs](../normalizers.mjs) validates and normalizes preference, workspace, widget state, channel, and user app payloads.
6. [http.mjs](../http.mjs) provides JSON responses, CORS headers, cookie parsing, session cookies, and bounded JSON body reading.
7. [mock-oauth.mjs](../mock-oauth.mjs) owns personas, roles, role capabilities, access rules, authorization codes, session validation, and effective access computation.
8. Authorization and token exchange create an opaque session reference in an HttpOnly `showcase_mock_session` cookie, and the token response also returns the opaque session reference when the client requests the cross-origin bearer fallback with `X-Showcase-Session-Mode: bearer`.
9. [state-store.mjs](../state-store.mjs) loads and saves sessions and per-user state with atomic, serialized JSON file writes, and migrates legacy `gridState` entries into `widgetState` during user-state normalization.
10. User state endpoints require a valid session cookie or `Authorization: Bearer <session>` header and scope data to the authenticated user ID.
11. Request errors return JSON `{ "error": "..." }` with 400, 401, 403, 404, 413, or 500 status codes.

## Endpoints

| Method | Path                         | Purpose                                                                             |
| ------ | ---------------------------- | ----------------------------------------------------------------------------------- |
| GET    | `/api/health`                | Health check                                                                        |
| GET    | `/api/oauth/personas`        | Mock personas for the authorize screen                                              |
| POST   | `/api/oauth/authorize`       | Validate an authorization request and return a code                                 |
| POST   | `/api/oauth/token`           | Verify PKCE, create a session, and set the session cookie                           |
| GET    | `/api/oauth/session`         | Validate the session cookie and return user, role, capabilities, groups, and access |
| POST   | `/api/oauth/revoke`          | Revoke the session and clear the cookie                                             |
| GET    | `/api/me/preferences`        | Read the signed-in user's design system preferences                                 |
| PUT    | `/api/me/preferences`        | Save design system preferences                                                      |
| GET    | `/api/me/workspace-widgets`  | Read the signed-in user's workspace widget map                                      |
| PUT    | `/api/me/workspace-widgets`  | Save the workspace widget map; requires `manageWidgets`                             |
| GET    | `/api/me/workspace-metadata` | Read the signed-in user's workspace metadata overrides                              |
| PUT    | `/api/me/workspace-metadata` | Save workspace metadata; requires `editWorkspaceMetadata`                           |
| GET    | `/api/me/app-channels`       | Read the signed-in user's per-app channel selections                                |
| PUT    | `/api/me/app-channels`       | Save per-app channel selections; requires `switchAppChannel`                        |
| GET    | `/api/me/widget-state`       | Read the signed-in user's persisted widget state snapshot map                       |
| PUT    | `/api/me/widget-state`       | Save the widget state snapshot map                                                  |
| GET    | `/api/me/apps`               | Read favourite app IDs and created apps                                             |
| PUT    | `/api/me/apps`               | Save favourite app IDs and created apps                                             |
| POST   | `/api/dev/reset`             | Clear all sessions and user state and save the empty state file                     |

## Commands

Start the backend on port `4400`:

```sh
npx nx run local-backend:serve
```

Showcase local development proxies `/api` to this server through [proxy.local.config.cjs](../../../apps/showcase/proxy.local.config.cjs).

## Roles and capabilities

Each mock persona has a workspace role.
The session response includes the role and computed capabilities so the client does not check group or role names in components.
Only the `workspace-admin` role grants `manageWidgets`, `editWorkspaceMetadata`, and `switchAppChannel`, and the workspace widget, workspace metadata, and app channel write endpoints reject other roles with `403`.
App channel payloads map each app ID to `{ "kind": "private" }` or `{ "kind": "shared", "color": "red" | "amber" | "green" | "blue" | "violet" }`; the runtime channel key always resolves private selections to `private:<appId>`.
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
- Delete the state file and restart the backend, or send `POST /api/dev/reset`, to reset all stored sessions and user state.

## Devcontainer

`.devcontainer/devcontainer.json` forwards port `4400` with the other workspace ports from `tools/ports/ports.json`.
`npx nx run ports:sync-devcontainer` adds missing forwarded ports and `npx nx run ports:check` verifies the port assignments.
Rebuild or reopen the devcontainer after changing `forwardPorts`, or add the port in the editor Ports view.
