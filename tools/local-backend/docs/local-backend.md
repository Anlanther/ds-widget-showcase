# Local Backend

`local-backend` is a local HTTP mock backend for showcase OAuth sessions and persisted user state.
It runs on port `4400` and stores state in `tmp/local-backend/state.json`.
It is the replacement for browser `localStorage` persistence.

## Behavior

1. [server.mjs](../server.mjs) serves JSON endpoints under `/api`.
2. [mock-oauth.mjs](../mock-oauth.mjs) owns personas, roles, role capabilities, access rules, authorization codes, session validation, and effective access computation.
3. Authorization and token exchange create an opaque session reference in an HttpOnly `showcase_mock_session` cookie.
4. [state-store.mjs](../state-store.mjs) loads and saves sessions and per-user state with atomic, serialized JSON file writes.
5. User state endpoints require a valid session cookie and scope data to the authenticated user ID.
6. Request errors return JSON `{ "error": "..." }` with 400, 401, 403, 404, 413, or 500 status codes.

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
| GET    | `/api/me/apps`               | Read favourite app IDs and created apps                                             |
| PUT    | `/api/me/apps`               | Save favourite app IDs and created apps                                             |

## Commands

Start the backend on port `4400`:

```sh
npx nx run local-backend:serve
```

Showcase local development proxies `/api` to this server through [proxy.local.config.cjs](../../../apps/showcase/proxy.local.config.cjs).

## Roles and capabilities

Each mock persona has a workspace role.
The session response includes the role and computed capabilities so the client does not check group or role names in components.
Only the `workspace-admin` role grants `manageWidgets` and `editWorkspaceMetadata`, and the workspace widget and workspace metadata write endpoints reject other roles with `403`.

## Options

- `--port=<port>` or `LOCAL_BACKEND_PORT` changes the port from the `localBackend` value in `tools/ports/ports.json`.
- `LOCAL_BACKEND_STATE_FILE` changes the state file path; relative paths resolve from the workspace root.
- Delete the state file and restart the backend to reset all stored sessions and user state.

## Devcontainer

`.devcontainer/devcontainer.json` forwards port `4400` with the other workspace ports from `tools/ports/ports.json`.
`npx nx run ports:sync-devcontainer` adds missing forwarded ports and `npx nx run ports:check` verifies the port assignments.
Rebuild or reopen the devcontainer after changing `forwardPorts`, or add the port in the editor Ports view.
