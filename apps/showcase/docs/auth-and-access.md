# Authentication and Access

Showcase signs in through a simulated OAuth Authorization Code flow with PKCE and consumes backend-computed access decisions.
The auth feature lives in [features/auth](../src/app/features/auth/auth.routes.ts), with core auth, backend, and state modules under `core/`.
This document covers sign-in, session state, roles, capabilities, and backend enforcement; backend access rules and how decisions reach the UI live in [access-rules.md](./access-rules.md).
[ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md) records the access model, workspace roles, and capabilities.

## OAuth flow

- [auth.routes.ts](../src/app/features/auth/auth.routes.ts) exposes the public `/auth/authorize` and `/auth/callback` routes, while the shell wildcard route in [app.routes.ts](../src/app/app.routes.ts) is protected by `authGuard`.
- [auth.guard.ts](../src/app/core/auth/auth.guard.ts) calls `AuthService.initialize()` to validate the existing session through `GET /api/oauth/session`; with no session it redirects to `/auth/authorize` through `AuthService.startAuthorization(router.url)`.
- [pkce.ts](../src/app/core/auth/pkce.ts) generates the state, verifier, and SHA-256 challenge, and [oauth-storage.ts](../src/app/core/auth/oauth-storage.ts) stores the pending request under `showcase-oauth-pending` in `sessionStorage` with a sanitized same-origin `returnUrl`.
- [authorize-page.ts](../src/app/features/auth/authorize-page.ts) loads mock personas from `GET /api/oauth/personas` with `resource()`; choosing one calls `AuthService.authorizeWithPersona()`, which posts to `/api/oauth/authorize` and navigates to `/auth/callback` with `code` and `state`.
- [auth-callback-page.ts](../src/app/features/auth/auth-callback-page.ts) calls `AuthService.completeAuthorization()`, which exchanges the code and PKCE verifier at `/api/oauth/token`, clears the pending request, validates the session, loads design system preferences, persisted widget state, and widget collapse state, and redirects to the saved return URL.
- [oauth-api.ts](../src/app/core/backend/oauth-api.ts) wraps the OAuth endpoints and validates every response before the client uses it.
- The mock backend in [mock-oauth.mjs](../../../tools/local-backend/auth/mock-oauth.mjs) keeps the opaque session server-side and sets the HttpOnly `showcase_mock_session` cookie; the client never stores tokens in browser storage or signals.
- Only the transient pending PKCE request lives in `sessionStorage`; mock authorization codes expire after 2 minutes and sessions after 8 hours.
- The authorize and callback pages use `100dvh` with a `100vh` fallback and safe-area padding on all sides, with reduced padding below `sm`, so panels stay usable on notched phones and landscape viewports.

### Admin OAuth token inspection

- Workspace admins can inspect the current session's token set through `GET /api/admin/oauth/tokens`, which returns `tokenType`, `sessionToken`, `accessToken`, `expiresAt`, `clientId`, and `userId` for the signed-in admin's session with `Cache-Control: no-store`.
- The endpoint returns `401` without a session, `403` for any non-admin role, and `404` when token details are unavailable for the current session; it never lists tokens for other active sessions.
- The release-details help popup in [shell.html](../src/app/shell/shell.html) shows `Copy OAuth tokens` only for workspace admins when the endpoint succeeds and copies a serialized JSON token set to the clipboard; when the endpoint is missing or returns unavailable, it shows an unavailable message instead.
- Admin-only visibility of the copy action is a UI convenience, while the endpoint enforces the `workspace-admin` check server-side.

## Session state

- [auth.service.ts](../src/app/core/state/auth.service.ts) is the root singleton that owns the `session`, `status`, `error`, `user`, `groups`, and `isAuthenticated` signals.
- `initialize()` deduplicates concurrent session validation and loads design system preferences before the shell route matches, so saved theme settings apply before the first shell render.
- `logout(returnUrl)` revokes the session through `POST /api/oauth/revoke` on a best-effort basis, clears the pending request and session, clears `SharedStateService` widget seeds, resets persisted widget state and widget collapse state, resets `InteropService` app channels, resets the navigation lock and notifications, resets design system preferences, and starts a new authorization flow.
- The user menu in [shell.html](../src/app/shell/shell.html) shows the signed-in workspace role and session groups as non-interactive chips in its header, with a `Log out` item that calls `AuthService.logout(router.url)` and navigates to the returned `/auth/authorize` route; see [top-bar-controls.md](./top-bar-controls.md).
- [auth.model.ts](../src/app/core/state/auth.model.ts) defines `AuthSession` and `UserProfile`; sessions carry `user`, `role`, `groups`, `teams`, `workflowMaintainerProjects`, `capabilities`, `access`, and `expiresAt`.

## Roles and capabilities

- [access.model.ts](../src/app/core/state/access.model.ts) defines the roles `workspace-admin`, `workspace-member`, and `workspace-viewer`, and `WorkspaceCapabilities` with `manageWidgets`, `manageWorkspaces`, `manageApps`, `manageAccess`, and `switchAppChannel`.
- [access.service.ts](../src/app/core/state/access.service.ts) exposes readonly `role`, `isWorkspaceAdmin`, `teams`, `workflowMaintainerProjects`, `canManageWidgets`, `canManageWorkspaces`, `canManageApps`, `canManageAccess`, and `canSwitchAppChannel` signals plus `canAuthorComposition(projectId)` derived from the session, so components never check role or group names.
- `isWorkspaceAdmin` is true only for the `workspace-admin` role and gates the admin-only shell tabs and navigation; see [apps-directory.md](./apps-directory.md).
- The session response returns the role and computed capabilities, and [oauth-api.ts](../src/app/core/backend/oauth-api.ts) validates them before creating `AuthSession`.

| Role               | `manageWidgets` | `manageWorkspaces` | `manageApps` | `manageAccess` | `switchAppChannel` |
| ------------------ | --------------- | ------------------ | ------------ | -------------- | ------------------ |
| `workspace-admin`  | yes             | yes                | yes          | yes            | yes                |
| `workspace-member` | no              | no                 | no           | no             | no                 |
| `workspace-viewer` | no              | no                 | no           | no             | no                 |

## Backend enforcement

The local backend enforces capabilities and team authority with HTTP `403`.

| Endpoint                                                                                                                            | Requirement                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `PUT /api/me/workspace-widgets`                                                                                                     | `manageWidgets`                                                                  |
| `PUT /api/me/app-channels`                                                                                                          | `switchAppChannel`                                                               |
| App catalog writes under `/api/apps`                                                                                                | `manageApps`                                                                     |
| Workspace catalog writes under `/api/apps/:appId/workspaces`                                                                        | `manageWorkspaces`                                                               |
| Access policy reads and writes under `/api/access-policies`                                                                         | `manageAccess`                                                                   |
| `/api/me/apps`, `/api/me/widget-state`                                                                                              | Authenticated session only                                                       |
| `PUT /api/compositions/:workflowId`, `POST /api/compositions/import`, `PUT /api/environments/:environment/compositions/:workflowId` | Maintainer or reviewer team from the composition owner project's registry record |

- Shared composition writes, imports, and publications require a maintainer or reviewer team from the composition owner project registry record instead of a workspace capability or role; `GET /api/oauth/session` and `GET /api/projects` expose `workflowMaintainerProjects` for the signed-in session.
- Catalog endpoints return `401` when unauthenticated, `403` when a capability is missing, `404` for an unknown app or workspace, `400` for invalid payloads or IDs, and `409` when deleting the last workspace of an app or on a composition revision conflict.
- Release permissions are separate from workspace capabilities, workflow maintainer authority, and domain ownership: descriptor registration requires a project maintainer or reviewer team, environment pointer promotion and rollback require a team listed in the project record's `releaseApprovers[environment]`, widget disable or restore requires a core maintainer team, and workflow maintainer authority grants no widget release rights.
- See [widget-release-model.md](../../../configuration/docs/widget-release-model.md) for the release permission contract and [local-backend.md](../../../tools/local-backend/docs/local-backend.md) for the endpoint list.

## Capability-gated UI

- The Apps directory gates `New app`, app edit, and app delete controls with `canManageApps()`; see [app-management.md](./app-management.md).
- The workspace page and sidebar gate workspace add, edit, and delete controls with `canManageWorkspaces()`, gate workspace access editing with `canManageAccess()`, and show the sidebar `Actions` section when the role has any relevant management capability.
- The shell renders the Compositions, Access, and Lifecycle tabs only when `AccessService.isWorkspaceAdmin()` is true, and direct `/compositions`, `/access`, or `/widget-lifecycle` visits redirect to `/apps` for non-admins.
- App cards, direct app routes, and `app.open` host commands all consult access decisions: hidden and locked apps are rejected, read-only apps open in read-only mode, and hidden apps are omitted from `GET /api/apps`.
- Capability-gated controls and admin-only tab visibility are a UX layer only; capability checks, catalog validation, workflow maintainer authorization, and user-scoped sessions in the local backend remain the write boundary.

## Related code

- [authorize-page.ts](../src/app/features/auth/authorize-page.ts) and [auth-callback-page.ts](../src/app/features/auth/auth-callback-page.ts) with their `.html` templates - persona picker, pending-request, loading, error, and callback progress and error states.
- [oauth-api.ts](../src/app/core/backend/oauth-api.ts) and [oauth.model.ts](../src/app/core/backend/oauth.model.ts) - OAuth HTTP client, payload validation, admin token inspection read, and persona and request/response types.
- [oauth-routes.mjs](../../../tools/local-backend/auth/oauth-routes.mjs) and [oauth-routes.test.mjs](../../../tools/local-backend/auth/oauth-routes.test.mjs) - OAuth HTTP routes including the admin-only token route and its role and unavailable-session coverage.
- [catalog-routes.mjs](../../../tools/local-backend/catalog/catalog-routes.mjs) - catalog route composition facade over app and workspace route handlers and shared helpers.
- [pkce.ts](../src/app/core/auth/pkce.ts), [oauth-storage.ts](../src/app/core/auth/oauth-storage.ts), [auth.service.ts](../src/app/core/state/auth.service.ts), [access.service.ts](../src/app/core/state/access.service.ts), and [access.model.ts](../src/app/core/state/access.model.ts) - PKCE generation, pending request storage, session state, capability signals, and role labels.
- [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts) and [app-catalog.persistence.ts](../src/app/features/apps/state/app-catalog/app-catalog.persistence.ts) - route-scoped catalog state, admin intent methods, and validated `/api/apps` reads and writes.
- [access-rules.md](./access-rules.md), [local-backend.md](../../../tools/local-backend/docs/local-backend.md), [state-management.md](./state-management.md), [compositions.md](./compositions.md), [workspace-widgets.md](./workspace-widgets.md), and [app-channels.md](./app-channels.md) - rule tables and decision model, personas and endpoints, state ownership, composition authoring access, workspace behavior, and the `switchAppChannel` capability.
