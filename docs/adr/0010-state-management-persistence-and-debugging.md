# ADR 0010: State Management, Persistence, and Debugging

## Status

Accepted

The grid-specific persistence and debugging details in this record were later generalized into the generic persisted widget state store in [ADR 0017](./0017-generic-widget-state-persistence.md); the signals-and-services, widget-local state, backend persistence, and debugging decisions remain in effect.

Per-user created apps and workspace metadata overrides were later moved into the shared backend app catalog in [ADR 0019](./0019-admin-managed-app-and-workspace-catalog.md); `/api/me/apps` now stores favourite app IDs only, `/api/me/workspace-metadata` no longer exists, and per-user widget instances, widget state, channels, favourites, and preferences remain per user.

## Date

2026-12-20

## Scope

- `showcase`
- `widget`
- `shared-state`
- `local-backend`
- `testing-utils`
- `workspace`

## Context

A debate compared classic NgRx Store with signals for modern Angular applications, including a large legacy app with reducers, effects, and selectors, and then examined showcase and remote widgets to decide whether NgRx Store or NgRx SignalStore should standardize state across the workspace.
Follow-up questions clarified that the intent was no NgRx and no global signal store, and asked where feature state files should live.
Showcase and widget state spans local component state, feature state shared by sibling components, and cross-remote state.
The state model also does not say how a single widget remote should organize substantial widget-local state: the Core Grid widget grew past 500 lines because one component mixed the host contract, AG Grid module and column configuration, filter translation, order loading, editing and bulk validation, server paging, grid state persistence, and AG Grid event wiring, and owned dozens of signals, two grid APIs, two `GridStateController` instances, a `GridEditController`, and a `GridInfiniteQueryController` in one file.
Options discussed were keeping all state in the component, moving it into a root `@Service()` singleton, or giving the widget a component-provided state service; a root singleton would share mutable signals and controllers across every placement of the same widget, while keeping everything in the component left one large class with mixed responsibilities and moving widget-specific state into shared code would cross widget boundaries.
Showcase previously stored design system preferences, workspace widgets, and user app preferences in `localStorage`, and the browser-side `MockOAuthServer` kept sessions in `localStorage`, but the user rejected all state held in `localStorage` and asked for state to be saved in a backend.
At that point the workspace had no backend server, only the `local-widget-host` gateway for widget remotes.
Showcase also needs realistic initial widget data for demos across multiple workspaces while widget projects must stay decoupled and own their state shapes, and the earlier approach passed preset inputs and kept mocks and widget state interfaces in shared locations, which mixed demo data with runtime contracts.
A user asked how to debug showcase state without a Redux DevTools extension: NgRx provides a Redux extension because all changes flow through one action stream while this workspace deliberately avoids NgRx and a global store, showcase state is spread across component signals, route-scoped feature stores, core singleton services, and shared runtime services, and Angular DevTools supports a live signal graph, component inspection, an injector tree, a router tree, and profiling for development builds.

## Decision

### Signals, services, and state ownership

- Use Angular signals, `computed()`, `linkedSignal()`, and `resource()` with services instead of NgRx Store or NgRx SignalStore.
- Keep state with the owner that needs it: transient view state stays in the component, feature state shared by sibling components uses a feature service, app-wide state uses a core service, and feature state is provided on the route when its lifetime should match a route, as `WorkbenchStore` does for workspace widget state.
- Share state across the host and remotes only through typed contracts or shared singleton services in `@shared-state/shared-state`.
- Use `resource()` for asynchronous loading, error, and retry state instead of ad hoc loading flags, use `linkedSignal()` for local state that must reset when host state changes, and use `computed()` instead of `effect()` to derive state.
- Name shared feature state folders `state/` and not `store/`.
- Do not create a global application store, and do not add NgRx Store or SignalStore without a specific documented cross-domain requirement; evaluate a feature-scoped signal store only for normalized entities, devtools, or complex async orchestration, and document the exception.
- Standardize these rules in the `state-management` skill and Angular instructions.

### Widget-local state services

- Complex widget-local state uses a dedicated component-provided state service directly under `apps/widgets/<widget-name>/src/app/state/<name>.store.ts`, following the widget folder rules in [ADR 0007](./0007-widget-remote-structure-generator-and-tests.md).
- The widget component lists the store in its `providers` array and injects it, so each widget placement receives its own store instance and the store is destroyed with the component; state stays isolated per placement and resets on tab close or reload unless it is persisted through `GridStateService` in [ADR 0006](./0006-shared-widget-libraries-and-grid-toolkit.md).
- The store owns widget signals, resources, and stateful grid controllers, exposes readonly signals, and mutates state through intent methods, while the widget shell and its focused child components remain responsible for host contract inputs, frame chrome, widget channel adaptation, template bindings, and presentation configuration.
- Keep imperative AG Grid API access, `GridStateController` instances, transactions, and grid option application in a companion component-provided binding service rather than in the state store.
- Keep query translators and other pure widget helpers alongside the store in the widget's `state/` folder, and keep AG Grid modules, column definitions, and options in the widget's `constants/` folder.
- Simple widgets with only a few component-local signals keep state in the component until the state and interactions justify extracting a store.
- Have the widget component pass its host identity signals and `onAction` signal to the store so the store derives placement-scoped grid keys and sends host intents without reading host state directly.
- State services are visible in the widget component's injector tree in Angular DevTools and use `debugName` values prefixed with the store name.

### Mock state seeding

- Create `@testing-utils/testing-utils` to own mock widget state data for showcase, storing one opaque mock data file per widget remote under `libs/testing-utils/src/lib/mock-data/`, keyed by preset names and typed as `Readonly<Record<string, unknown>>`.
- Provide `resolveWidgetMockState(type, preset)` with a `default` preset fallback and `createMockWidgetStates(tabs)`, which walks workspace tab seed entries and builds `WidgetStateSnapshot` entries using each seed `uuid` as `widgetId`.
- Register every widget mock map in `WIDGET_MOCK_STATES` and export new fixtures from the library index.
- Have `AppShell` seed `SharedStateService` in its constructor with `createMockWidgetStates(WORKSPACE_TABS)`, keep widget state interfaces, default state, and type guards inside each widget remote, and keep `@shared-state/shared-state` widget-agnostic.
- When no fixture matches, seed nothing and let the widget fall back to its own default state, and let workspace seed entries in `workspace-tabs.constants.ts` select fixtures with an optional `preset`.

### Local backend persistence

- Add `tools/local-backend` as a local Node HTTP mock backend listening on port `4400` by default and serving JSON endpoints under `/api`, persisting backend state to `tmp/local-backend/state.json`, overridable with `LOCAL_BACKEND_STATE_FILE`, with atomic file replacement through a serialized write chain.
- Persist these records per authenticated user in the backend:
    - Design system preferences under `/api/me/preferences`.
    - Workspace widget metadata, placement, and size under `/api/me/workspace-widgets`.
    - Favourite app IDs and created apps under `/api/me/apps`.
    - Workspace metadata overrides under `/api/me/workspace-metadata`.
    - Per-user app channel selections under `/api/me/app-channels`.
    - Per-placement grid state snapshots under `/api/me/grid-state`.
    - OAuth sessions and authorization codes in backend state and memory following [ADR 0011](./0011-authentication-access-and-roles.md).
- Derive the user from the session cookie on user state endpoints rather than accepting an owner ID from the client, and validate request payloads for preferences, workspace widgets, user apps, workspace metadata, app channels, and grid state before storing them.
- Validate every app channel selection in the backend and reject workspace widget, workspace metadata, and app channel writes without the required capability with HTTP `403` per [ADR 0011](./0011-authentication-access-and-roles.md).
- Remove all `localStorage` reads and writes and delete the unused `shell-session.storage.ts` helper; keep the pending PKCE OAuth request in `sessionStorage` only between the authorize and callback steps because it is transient flow state rather than persisted application state.
- Keep the signals-and-services state model and no-global-store rules from this decision.
- Use `provideHttpClient()` in showcase and relative `/api` URLs from the client, and proxy `/api` to `SHOWCASE_LOCAL_BACKEND`, defaulting to `http://localhost:4400`, through `apps/showcase/proxy.local.config.cjs`.
- Keep `OAuthApi`, `WorkbenchPersistence`, `UserAppsPersistence`, `DesignSystemPreferencesService`, and the feature persistence clients for workspace metadata, app channels, and grid state as the dedicated clients for validation, serialization, and HTTP.
- Load persisted stores with `resource()` after session validation and mutate persisted state only through store intent methods, serializing and debouncing workbench writes.
- Validate the session in `AuthService.initialize()` before the shell route matches, then load design system preferences so the shell renders with saved preferences before the first shell paint, and reset design system preferences, revoke the session, and clear shared widget state on logout.
- Keep collapsed and width workspace sidebar state route-scoped rather than persisted, with backend preferences as a possible extension if cross-reload persistence is later requested.
- Local development requires `npx nx run local-backend:serve` and forwards port `4400` per [ADR 0008](./0008-local-widget-development-and-ports.md); showcase state survives reloads and backend restarts per signed-in persona, isolated by user ID, and resetting stored state means deleting `tmp/local-backend/state.json` and restarting the backend.
- Standalone widget previews do not share host backend sessions or preferences and keep their default state, while a production deployment needs a backend serving `/api` on the same origin or an equivalent proxy.

### Debugging

- Use Angular DevTools as the primary state debugging tool instead of adopting NgRx for devtools: use the Components signal graph for component-owned state and remote widget state, the Injector Tree for service instances, the Router Tree for route-scoped provider lifetime, and the Profiler for change detection cost.
- Assign `debugName` options to host and widget signals, computeds, linked signals, effects, and resources so signal graph nodes have readable labels, using a component or service camelCase prefix plus the property name such as `workbench.widgets`, `userApps.favouriteAppIds`, `shell.applyRoute`, and `statsWidget.status`.
- Install a dev-only console bridge from `AppShell` through `installShowcaseDebugBridge()` in `shell/utils/debug-bridge.ts`, guard it with `isDevMode()`, expose it as `globalThis.__showcase`, and remove it when the shell is destroyed.
- Expose `auth`, `access`, `workbench`, `userApps`, `sharedState`, `catalog`, `designSystem`, and `preferences` through the bridge for console inspection and intent-method calls.
- Document the workflow in `apps/showcase/docs/state-management.md` and the `state-management` skill: signal graph watch, breakpoint, and upstream or downstream actions for reactive changes; Injector Tree provider logging for root and route-scoped service instances; `__showcase` for direct console inspection of public signals and intent methods in development; breakpoints or logpoints on intent methods as the action log for persisted mutations; and backend inspection through `tmp/local-backend/state.json` or `/api/me/*` endpoints.
- Keep the debugging approach additive and dev-only, do not add a global application store or NgRx for debugging, keep `debugName` values on new signals, computeds, linked signals, and effects, and keep new debug helpers behind `isDevMode()`.

## Alternatives considered

- **NgRx Store with actions, reducers, effects, and selectors** - rejected for this workspace because signals, computed values, and scoped services cover the state needs with less ceremony and no global store.
- **NgRx SignalStore** - rejected as the default because it still introduces a store abstraction and conventions that the workspace does not need.
- **A single global signal store** - rejected because it recreates the coupling of a root store without a cross-domain requirement.
- **Component-only state everywhere** - rejected because feature and cross-remote state need owners that outlive a component or cross remote boundaries.
- **`effect()` for derived state** - rejected because `computed()` expresses dependencies more safely and avoids synchronization loops.
- **Keep all Core Grid state in the widget component** - rejected because the component exceeded the 500-line rule and combined data loading, editing, paging, persistence, and rendering concerns in one class.
- **Use a root `@Service()` store for the widget** - rejected because a singleton would share mutable state across widget placements, breaking isolation and placement-scoped persistence.
- **Put widget-specific state in `@shared-state/shared-state` or showcase** - rejected because widget-specific state types and mutable state stay inside the widget remote.
- **Adopt NgRx SignalStore for the widget** - rejected because this decision already rejects NgRx stores for this workspace without a documented cross-domain exception.
- **Keep mock data inside each widget remote** - rejected because the host would need to import widget code or load extra mock exposes and mocks would ship with every widget.
- **Hardcode mock data in showcase** - rejected because the host would know every widget's domain shape and duplicate fixtures.
- **Keep widget state interfaces and mocks in `shared-state`** - rejected because the shared runtime library would couple to every widget's state shape.
- **Pass state through a preset input** - rejected because state belongs in the shared state service and inputs should carry identity and context only.
- **Generate mock data from remote metadata** - rejected because realistic demo data needs domain-specific payloads.
- **Keep `localStorage` persistence** - rejected by the user, and browser-local state is neither per-user nor shared across devices.
- **Use IndexedDB** - rejected because it is still client-side storage rather than backend persistence.
- **Extend `local-widget-host` with the state API** - rejected to keep widget discovery and proxying separate from backend domain responsibilities.
- **Run an in-memory mock backend without disk persistence** - rejected because browser reloads and backend restarts would lose sessions and saved state.
- **Keep `MockOAuthServer` in the browser and store sessions in `sessionStorage`** - rejected because it still holds state in browser storage and contradicts backend-authoritative access.
- **Accept an owner ID from the client on state endpoints** - rejected because the backend should derive the user from the session cookie.
- **Persist only preferences and leave workspace widgets session-only** - rejected because the user asked for all showcase state to be saved in the backend.
- **Add a global store or NgRx to coordinate persistence** - rejected because signals, scoped services, `resource()`, and HTTP clients cover the need.
- **Adopt NgRx Store or NgRx SignalStore for Redux DevTools** - rejected because this decision explicitly avoids a global store and the debugging need does not justify changing the state model.
- **Build a custom in-app state inspector panel** - rejected as unnecessary because Angular DevTools, the injector tree, and a small console bridge cover navigation and inspection.
- **Expose a debug bridge unconditionally** - rejected because production pages should not expose service instances or mutation methods on `globalThis`.
- **Rely on `console.log` and `effect()` logging as the primary workflow** - rejected because the logging is noisy and requires temporary code edits, while signal graph watching and logpoints are cleaner.
- **Leave services inaccessible from the console and use only component inspection** - rejected because service-owned state and intent methods are the core of showcase state.

## Consequences

### Positive

- State files live with the owner component or feature and use `state/` naming, and state is promoted only when sibling components or routes need it, which avoids premature folders and stores.
- Each Core Grid placement gets isolated state, controllers and resources are cleaned up with the component, the widget component is reduced to host-contract adaptation, template configuration, and event forwarding, and future widgets with substantial state follow the same store plus grid-binding split instead of growing monolithic components.
- The host seeds state without importing widget types or state interfaces, widgets remain runnable in standalone previews through their own defaults, and mock fixtures can change independently of widget projects.
- Showcase state survives reloads and backend restarts for each signed-in persona and is isolated by user ID, and localStorage is no longer used for application state.
- Signal graphs show readable names for host services, shell components, dialogs, menus, and widget remotes, and developers can inspect state and call intent methods from the console with `__showcase` in development builds only.

### Negative

- Cross-remote state needs a shared singleton package registered in `createSharedConfig()`.
- Complex future state needs can revisit the decision and record an exception in the docs and skill, and contributors have an explicit skill and Angular instructions that encode these rules.
- A new widget may add a fixture file and register it in `WIDGET_MOCK_STATES`, and workspace seed entries select fixtures with an optional `preset`.
- Local development requires `local-backend:serve` and port `4400`, workspace widgets and user apps load asynchronously, and stores expose loading, load error, and save error signals.
- Resetting stored state means deleting `tmp/local-backend/state.json` and restarting the backend, and a production deployment needs a backend serving `/api` on the same origin or an equivalent proxy.
- New signals, computeds, linked signals, and effects should keep a `debugName`, and new debug helpers must stay behind `isDevMode()`, with no production behaviour or payload changes introduced.

### Neutral

- OAuth sessions and authorization codes live in backend state and memory, while the pending PKCE OAuth request stays in `sessionStorage` only between the authorize and callback steps.
- Standalone widget previews do not share host backend sessions or preferences.
- The debugging workflow is documented in `apps/showcase/docs/state-management.md` and the `state-management` skill.

## References

- [state-management.md](../../apps/showcase/docs/state-management.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [testing-utils.md](../../libs/testing-utils/docs/testing-utils.md)
- [widget-state.md](../../libs/shared-state/docs/widget-state.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- [state patterns](../../.agents/skills/state-management/references/state-patterns.md)
- `.github/instructions/angular-instructions.md`
- `apps/showcase/src/app/shell/utils/debug-bridge.ts`
- `apps/showcase/src/app/shell/shell.ts`
- `apps/showcase/src/app/core/state/auth.service.ts`
- `apps/showcase/src/app/features/workbench/state/workbench/workbench.persistence.ts`
- `apps/showcase/src/app/features/apps/state/user-apps.persistence.ts`
- `apps/widgets/core/data-display/core-grid/src/app/state/core-grid.store.ts`
- `tools/local-backend/server.mjs`
- [ADR 0006: Shared Widget Libraries and Grid Toolkit](./0006-shared-widget-libraries-and-grid-toolkit.md)
- [ADR 0007: Widget Remote Structure, Generator, and Tests](./0007-widget-remote-structure-generator-and-tests.md)
- [ADR 0008: Local Widget Development and Ports](./0008-local-widget-development-and-ports.md)
- [ADR 0011: Authentication, Access, and Roles](./0011-authentication-access-and-roles.md)
