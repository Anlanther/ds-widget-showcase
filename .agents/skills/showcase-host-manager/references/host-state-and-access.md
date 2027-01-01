# Host State and Access

Use this reference when adding or changing host-side state, persistence, preferences, access gating, catalog state wiring or session behavior.
Read the state and access ownership rules in `apps/showcase/docs/state-management.md`, `apps/showcase/docs/state-ownership.md`, `apps/showcase/docs/state-persistence.md`, `apps/showcase/docs/auth-and-access.md` and `apps/showcase/docs/access-rules.md` before editing.

## State placement

- Keep component-local UI state in the component with `signal()` and `computed()`.
- Keep feature state shared by siblings or outliving a component in route-scoped feature stores under `apps/showcase/src/app/features/<feature>/state/`.
- Keep host-wide session or shell state in singleton services under `apps/showcase/src/app/core/state/`.
- Keep shell navigation and catalog reconciliation state under `apps/showcase/src/app/shell/state/`.
- Keep widget dialog state in the existing route-scoped `WidgetDialogStore` flow and clean it up on close, tab or workspace change.
- Follow `state-management` for store shape, intent methods, `computed()`, `linkedSignal()`, resources, RxJS usage and cleanup; do not introduce NgRx or a new global store.
- Persist application state through documented backend endpoints and persistence helpers; do not use `localStorage` for application state, and keep only the transient PKCE request in `sessionStorage`.
- Preserve per-user state keys, backend revision checks, catalog cascade cleanup, widget state pruning and logout reset.

## Access placement

- Consume access decisions from backend capabilities, `AccessService`, `AuthService`, and documented policy results, including `widgetFeatureAccess()`; pass resolved widget feature access through workspace slots, remote widgets, and widget dialogs; never infer permission from role or group names.
- Keep access editor widget scope and feature permission controls aligned with access policy validation and interop host-access models.
- Gate admin tabs, routes, catalog mutations, workspace and widget management, channel switching and access editing with existing capability signals; backend checks remain authoritative.
- Preserve hidden filtering, locked non-mounting, read-only inert behavior and denied-action feedback.
- Coordinate policies, personas, groups, teams, roles, capabilities and access admin UI changes with `access-manager`; coordinate app permission matrices with `app-creator`.
- Coordinate session, preferences and persistence changes with `state-management`.

## Change checklist

- Update the matching state or access host document under `apps/showcase/docs/` when behavior, ownership or contracts change.
- Add or update root Playwright coverage for state transitions, persistence across reload, logout reset, access states and admin flows.
- Run `npx nx run-many -t lint,build -p showcase --skip-nx-cache`, the targeted specs from `docs/testing.md`, and `npx nx run local-backend:test` when backend fixtures or policies change.
- Reset local state with `POST /api/dev/reset` or by deleting `tmp/local-backend/state.json` and restarting the backend after fixture or policy changes.
- Run `showcase-rubric` at the end of the change.
