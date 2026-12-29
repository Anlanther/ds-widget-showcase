# Authentication and Access

Showcase signs in through a simulated OAuth Authorization Code flow with PKCE and consumes backend-computed access decisions.
The auth feature lives in [features/auth](../src/app/features/auth/auth.routes.ts) and the core auth, backend, and state modules under `core/`.
[ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md) records the access model, workspace roles, and capabilities.

## OAuth flow

- [auth.routes.ts](../src/app/features/auth/auth.routes.ts) exposes the public `/auth/authorize` and `/auth/callback` routes, while the shell wildcard route in [app.routes.ts](../src/app/app.routes.ts) is protected by `authGuard`.
- [auth.guard.ts](../src/app/core/auth/auth.guard.ts) calls `AuthService.initialize()` to validate the existing session through `GET /api/oauth/session`.
- When no session exists, the guard returns `AuthService.startAuthorization(router.url)` and redirects to `/auth/authorize`.
- [pkce.ts](../src/app/core/auth/pkce.ts) generates the state, verifier, and SHA-256 challenge, and [oauth-storage.ts](../src/app/core/auth/oauth-storage.ts) stores the pending request under `showcase-oauth-pending` in `sessionStorage` with a sanitized same-origin `returnUrl`.
- [authorize-page.ts](../src/app/features/auth/authorize-page.ts) loads mock personas from `GET /api/oauth/personas` with `resource()`.
- Choosing a persona calls `AuthService.authorizeWithPersona()`, which posts to `/api/oauth/authorize` and navigates to `/auth/callback` with `code` and `state`.
- [auth-callback-page.ts](../src/app/features/auth/auth-callback-page.ts) calls `AuthService.completeAuthorization()`, which posts the code and PKCE verifier to `/api/oauth/token`, clears the pending request, validates the session through `GET /api/oauth/session`, loads design system preferences and persisted widget state, and redirects to the saved return URL.
- [oauth-api.ts](../src/app/core/backend/oauth-api.ts) wraps the OAuth endpoints and validates every response before the client uses it.
- The mock backend in [mock-oauth.mjs](../../../tools/local-backend/auth/mock-oauth.mjs) keeps the opaque session server-side and sets the HttpOnly `showcase_mock_session` cookie; the client never stores tokens in browser storage or signals.
- Only the transient pending PKCE request lives in `sessionStorage`, and mock authorization codes expire after 2 minutes while sessions expire after 8 hours.
- Workspace admins can inspect the current session's OAuth token set through `GET /api/admin/oauth/tokens`; the endpoint returns `tokenType`, `sessionToken`, `accessToken`, `expiresAt`, `clientId`, and `userId` for the signed-in admin's session with `Cache-Control: no-store`.
- The admin token endpoint returns `401` without a session, `403` for any non-admin role, and `404` when token details are unavailable for the current session; it never lists tokens for other active sessions.
- The release-details help popup in [shell.html](../src/app/shell/shell.html) shows `Copy OAuth tokens` only for workspace admins when the endpoint succeeds and copies a serialized JSON token set to the clipboard; when the endpoint is missing or returns unavailable, it shows an unavailable message instead.
- Admin-only visibility of the copy action is a UI convenience, while the admin token endpoint enforces the `workspace-admin` check server-side.
- The authorize and callback pages use `100dvh` with a `100vh` fallback and apply safe-area padding on all sides, with reduced padding below `sm`, so panels stay usable on notched phones and landscape viewports.

## Session state

- [auth.service.ts](../src/app/core/state/auth.service.ts) is the root singleton that owns `session`, `status`, `error`, `user`, `groups`, and `isAuthenticated` signals.
- `initialize()` deduplicates concurrent session validation and loads design system preferences before the shell route matches, so saved theme settings apply before the first shell render.
- `logout(returnUrl)` revokes the session through `POST /api/oauth/revoke` on a best-effort basis, clears the pending request and session, clears `SharedStateService` widget seeds, resets persisted widget state through `WidgetStateStore`, resets `InteropService` app channels, resets design system preferences, and starts a new authorization flow.
- The user menu in [shell.html](../src/app/shell/shell.html) shows the signed-in workspace role and session groups as non-interactive chips in its header and has a `Log out` item that calls `AuthService.logout(router.url)` and navigates to the returned `/auth/authorize` route.
- [auth.model.ts](../src/app/core/state/auth.model.ts) defines `AuthSession` and `UserProfile`; sessions carry `user`, `role`, `groups`, `teams`, `workflowMaintainerProjects`, `capabilities`, `access`, and `expiresAt`.

## Roles and capabilities

- [access.model.ts](../src/app/core/state/access.model.ts) defines the roles `workspace-admin`, `workspace-member`, and `workspace-viewer`.
- `WorkspaceCapabilities` contains `manageWidgets`, `manageWorkspaces`, `manageApps`, and `switchAppChannel`.
- Only `workspace-admin` receives all four capabilities as `true`; `workspace-member` and `workspace-viewer` receive `false` for all four in the mock backend.
- [access.service.ts](../src/app/core/state/access.service.ts) exposes readonly `role`, `isWorkspaceAdmin`, `teams`, `workflowMaintainerProjects`, `canManageWidgets`, `canManageWorkspaces`, `canManageApps`, and `canSwitchAppChannel` signals plus `canAuthorComposition(projectId)` derived from the session, so components never check role or group names.
- `isWorkspaceAdmin` is true only for the `workspace-admin` role and gates the admin-only shell tabs and navigation.
- The session response returns the role and computed capabilities, and [oauth-api.ts](../src/app/core/backend/oauth-api.ts) validates them before creating `AuthSession`.
- The local backend enforces capabilities with HTTP `403`: `PUT /api/me/workspace-widgets` requires `manageWidgets`, app catalog writes under `/api/apps` require `manageApps`, workspace catalog writes under `/api/apps/:appId/workspaces` require `manageWorkspaces`, and `PUT /api/me/app-channels` requires `switchAppChannel`.
- Shared composition writes, imports and publications require a maintainer or reviewer team from the composition owner project registry record instead of a workspace capability or role; `GET /api/oauth/session` and `GET /api/projects` expose the workflow maintainer projects for the signed-in session.
- Per-user favourites at `/api/me/apps` and widget state at `/api/me/widget-state` require an authenticated session but no workspace capability.
- Catalog endpoints return `401` when unauthenticated, `403` when the capability is missing, `404` for an unknown app or workspace, `400` for invalid payloads or IDs, and `409` when deleting the last workspace of an app.

## Effective access decisions

- An `AccessDecision` is `visible`, `locked`, or `hidden`, and `EffectiveAccess` maps app IDs, workspace IDs, and workspace widget types to decisions.
- The backend evaluates persona groups against its rules and omits resources that resolve to `visible`, so any unlisted resource defaults to visible.
- `combineAccess()` keeps the most restrictive decision along the chain, ordered `visible`, then `locked`, then `hidden`.
- `AccessService.appDecision()` returns visible for `created:` app IDs from migrated apps, returns session decisions for catalog app IDs, and combines app and workspace decisions in `workspaceDecision()` and workspace and widget decisions in `widgetDecision()`.
- `GET /api/apps` omits apps and workspaces that resolve to `hidden` for the session and returns locked items for client decoration.
- The mock backend defines the personas `admin` (`workspace-admin`, groups `showcase-admins`, `design-system`, `analytics`), `analyst` (`workspace-member`, groups `showcase-members`, `analytics`), and `viewer` (`workspace-viewer`, groups `showcase-viewers`) in [mock-identity.mjs](../../../tools/local-backend/auth/mock-identity.mjs).
- Domain and project ownership tags are not permission rules and grant no data access; access comes from backend capabilities and access rules only.
- The mock access rule tables in [access-rules.mjs](../../../tools/local-backend/auth/access-rules.mjs) key full catalog and workspace IDs for active rules and keep compatibility entries for seeded demo IDs such as `seed:team`, `foundations`, `studio`, and `analytics`; add new rules with full catalog and workspace IDs.
- The research pilot adds explicit rules keyed by catalog IDs: the `builtin:portfolio-desk` app is hidden for `showcase-viewers`, the `app:builtin:research-workspace:research` workspace is locked (read-only) for `showcase-viewers`, and the `credit-ratings` and `portfolio-exposure` widgets inside that workspace are hidden for `showcase-viewers` so restricted data is never rendered or published to that persona.
- Seeded catalog apps and workspaces without explicit rules resolve visible for every persona, including `builtin:interopability-test`, `builtin:console-lab`, `builtin:orders`, `builtin:ai-chat`, the `Research Workspace` app itself and the workflow apps; hidden widget types stay hidden from the viewer catalogue even when they appear in visible workflow apps because access combines restrictions across workspaces.
- `GET /api/catalogues/:environment` and `GET /api/catalogues/:environment/search` apply the same effective access decisions to deployed catalogue entries: a widget is omitted when every catalog workspace referencing it resolves hidden for the session, so the viewer catalogue snapshot and search results exclude `credit-ratings` and `portfolio-exposure`.
- Release permissions are separate from workspace capabilities, workflow maintainer authority and domain ownership: descriptor registration requires a project maintainer or reviewer team, environment pointer promotion and rollback require a team listed in the project record's `releaseApprovers[environment]`, and widget disable or restore requires a core maintainer team.
- Workflow maintainer authority comes from the composition owner project's `maintainers` and `reviewers` teams: `PUT /api/compositions/:workflowId`, `POST /api/compositions/import` and `PUT /api/environments/:environment/compositions/:workflowId` require that team and rejecting non-maintainers returns `403`; promotion does not grant widget release rights.
- Mock personas carry fixture `teams` separately from display `groups`: `admin` has every workflow and widget project fixture team, `analyst` has investment research, workflow automation, client reporting, risk management and analytics reporting teams, and `viewer` has no team. Real deployments map environment approvers and workflow maintainers to real review teams.

## Where access is applied

- The Apps Directory and My apps views filter hidden apps out of their lists and suggestions, and [app-access.ts](../src/app/features/apps/state/app-access.ts) decorates locked cards with `locked` and `lockReason`.
- Locked app cards render disabled with the lock reason, and card open handlers ignore locked cards; `created:` apps resolve visible.
- The Apps directory gates `New app`, app edit, and app delete controls with `canManageApps()`, and the workspace page and sidebar gate workspace add, edit, and delete controls with `canManageWorkspaces()`.
- Shared composition reads at `/api/compositions` and exports omit definitions for hidden apps and workspaces, publications at `/api/environments/:environment/compositions` apply the same filtering, and composition writes, imports and publishes require a matching workflow maintainer team and expected revision; publish validation also rejects hidden or locked app, workspace and widget references as restricted before any publication record changes; see [ADR 0008](../../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).
- The `Compositions` page offers only maintainable owner projects in its editor, disables save and publish without workflow maintainer access, and relies on backend `403` responses for enforcement; catalogue search only shows visible widgets and marks unavailable entries.
- The workspace sidebar renders the catalog workspaces returned for the session, which omits hidden workspaces, and its `Actions` section appears only when the role has `manageWidgets` or `manageWorkspaces`.
- The shell renders the Compositions and Lifecycle tabs only when `AccessService.isWorkspaceAdmin()` is true, the user menu header shows the session role label and all session groups as non-interactive chips, and direct `/compositions` or `/widget-lifecycle` visits redirect to `/apps` for non-admins.
- The shell's app route lookup in [shell.ts](../src/app/shell/shell.ts) does not consult `AccessService`, so direct navigation to an app slug opens the app tab when its card decision is locked; hidden apps are not returned by `GET /api/apps` and are not addressable from the catalog.
- [workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) omits hidden widget instances and passes locked widget views to [workspace-grid-stack.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-stack/workspace-grid-stack.ts) and [workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts), which render locked widgets with `manageable` false and disable drag and resize for them.
- [widget-menu.ts](../src/app/features/workbench/components/widget-menu/widget-menu.ts) omits hidden widgets from the widget menu and shows locked widgets disabled with their reason.
- UI filtering, admin-only shell tab visibility, and capability-gated controls are a UX layer only; capability checks, catalog validation, hidden filtering, workflow maintainer authorization, and user-scoped sessions in the local backend remain the write boundary.

## Related code

- [authorize-page.html](../src/app/features/auth/authorize-page.html) - persona picker, loading, error, and pending-request states.
- [auth-callback-page.html](../src/app/features/auth/auth-callback-page.html) - callback progress and error states.
- [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts) - route-scoped shared app and workspace catalog state and admin intent methods.
- [app-catalog.persistence.ts](../src/app/features/apps/state/app-catalog/app-catalog.persistence.ts) - validated `/api/apps` reads and writes.
- [oauth-api.ts](../src/app/core/backend/oauth-api.ts) - OAuth HTTP client, payload validation, and admin token inspection read.
- [oauth-routes.mjs](../../../tools/local-backend/auth/oauth-routes.mjs) and [oauth-routes.test.mjs](../../../tools/local-backend/auth/oauth-routes.test.mjs) - OAuth HTTP routes including the admin-only token route and its role and unavailable-session coverage.
- [catalog-routes.mjs](../../../tools/local-backend/catalog/catalog-routes.mjs) - catalog route composition facade over app and workspace route handlers and shared helpers.
- [oauth.model.ts](../src/app/core/backend/oauth.model.ts) - OAuth persona and request/response types.
- [oauth-storage.ts](../src/app/core/auth/oauth-storage.ts) - pending OAuth request storage and return URL sanitizing.
- [pkce.ts](../src/app/core/auth/pkce.ts) - URL-safe random values and PKCE code challenge generation.
- [local-backend.md](../../../tools/local-backend/docs/local-backend.md) - mock backend personas, endpoints, capabilities, catalog behavior, and session behavior.
- [ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md) - shared app and workspace catalog and admin capability decision.
- [state-management.md](./state-management.md) - state ownership, persistence, and debugging.
- [apps-directory.md](./apps-directory.md) - app cards, access filtering, and locked cards.
- [compositions.md](./compositions.md) - workflow maintainer composition authoring and publication access.
- [workspace-widgets.md](./workspace-widgets.md) - role-gated widget management and workspace behavior.
- [app-channels.md](./app-channels.md) - channel selection and the `switchAppChannel` capability.
