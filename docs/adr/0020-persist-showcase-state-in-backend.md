# ADR 0020: Persist Showcase State in a Local Backend

## Status

Accepted

Extended by [ADR 0022](./0022-role-gate-workspace-management-and-persist-workspace-metadata.md) for role-gated workspace widget writes, workspace metadata persistence, and workspace sidebar state.

## Date

2026-12-19

## Scope

- `showcase`
- `local-backend`
- State management and persistence
- Authentication and access control
- Local development tooling

## Context

Showcase previously stored design system preferences, workspace widgets, and user app preferences in `localStorage`.
[ADR 0011](./0011-persist-design-system-preferences.md) chose browser-local persistence for preferences.
[ADR 0012](./0012-use-gridster2-and-workbench-store.md) and [ADR 0018](./0018-open-apps-as-route-addressable-tabs.md) kept workspace widget edits for the route session and reset them on reload.
The OAuth work in [ADR 0019](./0019-simulate-oauth-and-group-based-access.md) kept the browser-side `MockOAuthServer` sessions in `localStorage` and explicitly left the backend persistence model as a follow-up.
The user then rejected all state held in `localStorage` and asked for state to be saved in a backend.
The workspace had no backend server, only the `local-widget-host` gateway for widget remotes.

## Decision

Add `tools/local-backend` as a local Node HTTP mock backend listening on port `4400` by default and serving JSON endpoints under `/api`.
Persist backend state to `tmp/local-backend/state.json`, overridable with `LOCAL_BACKEND_STATE_FILE`, with atomic file replacement through a serialized write chain.
Move the mock OAuth authorization, token exchange, session validation, revocation, personas, and effective access computation into the backend.
Represent the client session with an opaque HttpOnly `showcase_mock_session` cookie; keep access tokens in backend session state and never expose them to client state or browser storage.

Persist these records per authenticated user in the backend:

- Design system preferences under `/api/me/preferences`.
- Workspace widget metadata, placement, and size under `/api/me/workspace-widgets`.
- Favourite app IDs and created apps under `/api/me/apps`.
- OAuth sessions and authorization codes in backend state and memory.

Backend user state endpoints derive the user from the session cookie rather than accepting an owner ID from the client.
Validate request payloads for preferences, workspace widgets, and user apps before storing them.

Use `provideHttpClient()` in showcase and relative `/api` URLs from the client.
Proxy `/api` to `SHOWCASE_LOCAL_BACKEND`, defaulting to `http://localhost:4400`, through `apps/showcase/proxy.local.config.cjs`.
Keep `OAuthApi`, `WorkbenchPersistence`, `UserAppsPersistence`, and `DesignSystemPreferencesService` as the dedicated clients for validation, serialization, and HTTP.
Load persisted stores with `resource()` and mutate persisted state only through store intent methods, serializing and debouncing workbench writes.
Validate the session in `AuthService.initialize()` before the shell route matches, then load design system preferences so the shell renders with saved preferences before the first shell paint.
Reset design system preferences, revoke the session, and clear shared widget state on logout.

Remove all `localStorage` reads and writes and delete the unused `shell-session.storage.ts` helper.
Keep the pending PKCE OAuth request in `sessionStorage` only between the authorize and callback steps because it is transient flow state rather than persisted application state.
Keep the signals-and-services state model and no-global-store rules from [ADR 0010](./0010-state-management-with-signals-and-services.md).

## Alternatives considered

- **Keep `localStorage` persistence** - rejected by the user, and browser-local state is neither per-user nor shared across devices.
- **Use IndexedDB** - rejected because it is still client-side storage rather than backend persistence.
- **Extend `local-widget-host` with the state API** - rejected to keep widget discovery and proxying separate from backend domain responsibilities.
- **Run an in-memory mock backend without disk persistence** - rejected because browser reloads and backend restarts would lose sessions and saved state.
- **Keep `MockOAuthServer` in the browser and store sessions in `sessionStorage`** - rejected because it still holds state in browser storage and contradicts backend-authoritative access.
- **Accept an owner ID from the client on state endpoints** - rejected because the backend should derive the user from the session cookie.
- **Persist only preferences and leave workspace widgets session-only** - rejected because the user asked for all showcase state to be saved in the backend.
- **Add a global store or NgRx to coordinate persistence** - rejected because signals, scoped services, `resource()`, and HTTP clients cover the need.

## Consequences

- Local development requires `npx nx run local-backend:serve` and forwards port `4400`.
- Showcase state survives reloads and backend restarts for each signed-in persona and is isolated by user ID.
- Resetting stored state means deleting `tmp/local-backend/state.json` and restarting the backend.
- Workspace widgets and user apps load asynchronously and stores expose loading, load error, and save error signals.
- Standalone widget previews do not share host backend sessions or preferences and keep their default state.
- A production deployment needs a backend serving `/api` on the same origin or an equivalent proxy; the static preview server requires the backend for API calls.
- [ADR 0011](./0011-persist-design-system-preferences.md) is superseded, and the persistence consequences of ADR 0012 and ADR 0018 are amended.

## References

- [ADR 0010: State Management with Signals and Services](./0010-state-management-with-signals-and-services.md)
- [ADR 0011: Persist Design System Preferences](./0011-persist-design-system-preferences.md)
- [ADR 0012: Use Gridster2 and WorkbenchStore](./0012-use-gridster2-and-workbench-store.md)
- [ADR 0018: Open Apps as Route-Addressable Tabs](./0018-open-apps-as-route-addressable-tabs.md)
- [ADR 0019: Simulate OAuth and Group-Based Access](./0019-simulate-oauth-and-group-based-access.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- `tools/local-backend/server.mjs`
- `apps/showcase/src/app/core/backend/oauth-api.ts`
- `apps/showcase/src/app/core/state/auth.service.ts`
- `apps/showcase/src/app/features/workbench/state/workbench/workbench.persistence.ts`
- `apps/showcase/src/app/features/apps/state/user-apps.persistence.ts`
- Thread "Debugging showcase state and backend persistence"
