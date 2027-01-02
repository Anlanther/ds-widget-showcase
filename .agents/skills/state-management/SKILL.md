---
name: state-management
description: Designs and changes application state across showcase, shared libraries, and widget remotes. Covers state ownership, signals, computed and linkedSignal patterns, feature and singleton services, resource-based async state, persistence, and the host-widget contract across Module Federation. Use when adding or changing state, stores, services, signals, derived state, preferences, persistence, async loading state, or cross-remote state.
---

# State Management

This skill owns application state ownership, structure, and implementation conventions.
Keep state with the smallest owner that needs it and use signals for reactive state instead of a global store.

Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first; read `.github/instructions/dates-instructions.md` when touching timestamps or date state.
Read `docs/adr/0007-state-persistence-auth-and-app-catalog.md` for state management, widget-local state, persistence, auth, and the shared app catalog, and `docs/adr/0006-showcase-shell-workbench-and-mobile.md` for workbench layout and lifecycle state.
Read `apps/showcase/docs/state-management.md` when working in showcase, `libs/shared-state/docs/widget-state-persistence.md` when persisting widget state, and `libs/shared-state/docs/widget-contract.md` when the host and a widget remote interact.
Read `libs/interop/docs/channels-and-messaging.md`, `libs/interop/docs/message-catalog.md`, and `apps/showcase/docs/app-channels.md` when adding cross-widget messaging, app channel selections, or channel persistence.
Read `docs/adr/0006-showcase-shell-workbench-and-mobile.md` and `docs/adr/0011-admin-only-shell-tabs-and-role-group-display.md` when changing tab or workspace lifecycle; open workbenches and workspaces stay mounted and hidden, so widget local state resets on tab close or reload rather than on tab or workspace switch.
Admin-only shell tab visibility and route redirects belong to `AccessService.isWorkspaceAdmin` and `ShellNavigationStore`, and the user menu shows the session role and groups as read-only entries.
`app-creator` decides app-level data, service and state ownership while planning; this skill owns the state implementation patterns, persistence and host-widget boundary.
Reusable components belong to `ds-manager`, shared widget components to `widget-kit-manager`, shared SCSS and styling rules to `styling-manager`, widget remote layout and workbench wiring to `widget-manager`, host shell, global chrome and host feature implementation to `showcase-host-manager`, interop messaging, channels, and host commands to `interop-manager`, docs and indexes to `doc-manager`, and package READMEs to `readme-manager`.
Every path is relative to the project root.

## Index

Read only the file a step needs.

| File                           | Read when                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `references/state-patterns.md` | Choosing state shape or implementing service, signal, linkedSignal, resource, persistence, or remote contract patterns. |

## 1. Classify state and owner

Choose the narrowest owner before writing code:

- Local component UI: component `signal()` and `computed()` inside the component; reset on unmount is expected.
- Input-scoped state that must reset, such as host-supplied widget state: `linkedSignal()` with the host state signal as `source`.
- Feature state shared by siblings or outliving a component: feature service provided on the route, placed in `src/app/features/<feature>/state/<domain>/<name>.store.ts`, grouped by state domain with related persistence and pure helper modules in the same subdirectory.
- Complex widget-local state in one widget remote: component-provided state service using `@Injectable()` directly in `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/state/<name>.store.ts`, listed in the widget component's `providers` array so each placement gets isolated state and lifetime; keep companion binding services and pure state helpers in the same `state/` folder, add a `state/<domain>/` subfolder only when the widget owns multiple independent state domains, and keep simple widget state in the component.
- Host-wide state: singleton service using `@Service()` and `inject()`, placed in `src/app/core/state/`.
- Host-owned widget dialog state: route-scoped `WidgetDialogStore` in `apps/showcase/src/app/features/workbench/state/widget-dialog/`, owning open dialog instances, synthetic `dialog:<uuid>` identities, session-only size memory keyed by app and widget type, movable and close-confirmation options, and transient state pruning on close.
- State shared across the showcase host and widget remotes: add widget contracts, metadata, non-persisted seed state, and generic persisted widget state contracts and services to `libs/shared-state`, add messaging, app channels, and host commands to `libs/interop`, and register shared runtime packages in `createSharedConfig()` in `tools/module-federation/shared.ts`.
- Shared app and workspace catalog: keep catalog records backend-owned in `tools/local-backend` and load them into the route-scoped `AppCatalogStore` in `apps/showcase/src/app/features/apps/state/app-catalog/`; admins mutate catalog records through capability-gated `/api/apps` endpoints and store intent methods, while `UserAppsStore` owns only per-user favourites and components never add static app or workspace definitions.
- Shared release records: keep release descriptors, environment pointers, catalogue snapshots, disabled widgets and release audit records in backend state; never place release, launch-gate or pilot-measurement records in preferences or per-user state, and keep `workspaceWidgets`, `widgetState`, `appChannels` and favourites per user.
- Widget pub/sub messaging: use `InteropService`, `injectInterop()`, `InteropMessageType`, and the typed catalog in `libs/interop`; keep app channel selections in the route-scoped `AppChannelStore`, sync them into `InteropService`, and resolve private channels per app and workspace while shared colours stay app-wide.
- Widget-specific state: keep each widget's state interfaces, defaults, schema versions, parsers, and keys in that widget's `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/models/`, `constants/`, and `state/` folders.
- Shared widget component data: keep domain models, API calls, and shared domain state in `libs/<domain>-service`, register the service in `createSharedConfig()`, and let shared components subscribe to service Observables, use `resource()` with `firstValueFrom`, or receive data through inputs. Avoid `rxResource()` in code that renders inside widget remotes because Module Federation does not share the internal Angular `rxjs-interop` chunks.
- Persisted widget-owned state: use `PersistedWidgetState<TState>` and the shared `WidgetStateService` in `libs/shared-state` with `widgetStateKey({ appId, workspaceId, widgetId, key })`; showcase `WidgetStateStore` loads and saves the per-user map through `/api/me/widget-state`, prunes all slices for a widget instance on removal, and resets on logout.
- Widgets with multiple persisted domains use one `PersistedWidgetState` slice per local key, such as `filters` and `snapshots` in `core-filter`; bind every slice key through the component-provided store.
- Feature-gated persisted slices register in the backend widget feature registry and must consume host `features` access plus `readOnly`; the backend strips unreadable gated slices and rejects denied changes.
- Persisted grid view state: use `gridStateKey({ appId, workspaceId, widgetId, gridId })` and the `GridStateController` from `@widget-kit/grid` over the generic `WidgetStateService`; do not add AG Grid types to `@shared-state/shared-state` or keep grid state in showcase.
- Persisted chart view state: use `chartStateKey({ appId, workspaceId, widgetId, chartId })` and `ChartStateController` from `@widget-kit/chart` over the generic `WidgetStateService`; persist series and pie point visibility plus x-axis zoom, and do not add chart types to `@shared-state/shared-state`.
- Shared widget component UI state: keep transient state in the component instance and per-widget mutable state in the widget; use a shared singleton service only for intentionally shared data.
- Widget grid bindings: keep AG Grid APIs, `GridStateController` instances, and transactions in a companion component-provided binding service; keep state, signals, resources, and controllers in the widget's state store.
- Server data and async loading: `resource()` or a repository or cache service in `services/`; do not copy server data into long-lived widget signals.
- Navigation state that should be shareable or survive reload: router URL params or query params rather than duplicated signals.
- In-page view selection inside a shell tab, such as the Apps page Directory and My apps views, is route-backed in the shell navigation store rather than a duplicated component signal; keep both views mounted with `hidden` and `inert` so local filter state survives switches.

Use `state/` as the folder name, not `store/`, because the project does not use NgRx stores.
Do not create empty `state/` or `store/` folders before shared state exists; keep component-local state in the component.
In widget remotes, do not add a redundant per-widget domain folder under `src/app/state/` for a single store; keep `<name>.store.ts` and its companion files directly in `src/app/state/`.

Do not add NgRx Store, NgRx SignalStore, a global application store, or a shared mutable store unless a concrete cross-domain requirement justifies it.
If a future feature needs normalized entities, devtools, or complex async orchestration, evaluate `@ngrx/signals` for that feature only, verify it against the exception criteria in ADR 0007, and document the exception in `apps/showcase/docs/state-management.md` and this skill.
If remote widgets need shared state, keep generic widget contracts and state services in `libs/shared-state` and interop messaging or host commands in `libs/interop`; widget-specific state stays with its widget.
Never import from `apps/showcase` in a widget remote.

## 2. Implement state

- Expose readonly signals from services and mutate state through intent methods.
- Use `computed()` for derived state and `linkedSignal()` only for resettable derived state.
- Use `rxResource()` for Observable loaders in the host and `resource()` only when a Promise-based loader is required; both expose loading, error, and retry state. Widget remotes must use `resource()` from `@angular/core` instead of `rxResource()` because Module Federation does not share the internal `rxjs-interop` chunks.
- Use RxJS Observables and operators for async work, HTTP calls, debounced writes, and serialized queues instead of Promises, Promise chains, or manual timers. Controllers that must flush synchronously on dispose, such as `GridStateController`, may use an explicit timer guarded by synchronous `flush()` and `dispose()`.
- Use `effect()` only for side effects, never to derive one state value from another.
- Use `set()` or `update()` with immutable copies; never mutate signal values or exposed collections in place.
- Clean up timers, subscriptions, and async work with `DestroyRef` or cancellation.
- Streaming state in a component-provided widget store owns the single subscription, cancels on stop, error, done, and destroy, keeps partial replies marked interrupted, and ignores events after cancellation; see `apps/widgets/core/collaboration/ai-chat-demo/src/app/state/ai-chat-demo.store.ts`.
- Key state that survives unmount by stable instance identity, such as `widgetId` and `workspaceId`.
- Create timestamps with `DateService.nowMillis()` for numeric epoch fields and `DateService.nowISO()` for UTC ISO fields, and compare or sort dates with `DateService`; never use `Date.now()` or `new Date()` in stores or services.

Read `references/state-patterns.md` for service, signal, async, persistence, and contract examples.

## 3. Respect the host-widget boundary

- Widgets declare the single content `host` input from `@shared-state/shared-state` as `input.required<WidgetHostInputs>()`, which includes `appId`, `widgetId`, `workspaceId`, optional `dialog` context, and `onAction`, and derive identity signals with `widgetHostIdentity(this.host)`. The host owns the widget frame and frame actions.
- Supply non-persisted host seed state through `SharedStateService` using the generic `WidgetStateSeed<TState>` contract in `@shared-state/shared-state`; persisted state takes precedence over the host seed, which takes precedence over the widget default.
- Define each widget's state interface, default state, schema version, parser, and local state key in the widget remote itself; do not add widget-specific state types, defaults, parsers, or widget kind maps to `libs/shared-state` or another widget.
- Persist widget-owned state through `PersistedWidgetState<TState>`; pass a parser that checks the saved schema version and falls back safely when saved data is invalid or unsupported.
- Pass widget identity and context to shared widget components through explicit inputs and adapt their outputs to `host().onAction`; shared components never import `apps/showcase` or another widget remote.
- Keep widget-specific state types, defaults, and guards in the widget; shared widget components and libraries use only generic shared-state contracts or domain-service models.
- Keep transient widget view state inside the widget component.
- Pass IDs and readonly context to widgets rather than mutable objects, including optional dialog context through `host().dialog?.context`.
- Keep dialog instances transient: use synthetic `dialog:<uuid>` widget IDs, never reuse workspace placement IDs, close dialogs when the active app tab or workspace changes, and clear `SharedStateService` state plus prune `WidgetStateStore` slices after the target component destroys and flushes controllers.
- Send per-widget content intents through `host().onAction` using a `WidgetAction` variant, such as `notify`, instead of mutating host state or importing host code; frame actions are host-owned and do not round-trip through widgets.
- Use `HostCommandService` and the typed `HostCommandType` and `HostCommand` contract from `@interop/interop` for host-level capabilities such as app and workspace navigation, navigation lock, notifications, and `WidgetDialogOpen`; the host connects a handler and standalone previews receive failed command results.
- Use `injectInterop()` from `@interop/interop` for cross-widget communication; subscribe to specific message types with the message catalog and exclude self-echo unless a widget opts in.
- Persist widget state only when the product requires it, keyed by `widgetStateKey({ appId, workspaceId, widgetId, key })` and a widget-local state key; keep transient UI state local.
- Grid view state uses `gridStateKey({ appId, workspaceId, widgetId, gridId })` and `GridStateController` over `WidgetStateService`; showcase loads it before widgets mount, prunes a placement on widget removal, and resets it on logout. Do not persist pagination, scroll, focus, selection, or find state.
- Chart view state uses `chartStateKey({ appId, workspaceId, widgetId, chartId })` and `ChartStateController` over `WidgetStateService`; use one chart id per chart or mode, restore after chart creation, and flush and dispose controllers with the view.
- Widget grids register `EventApiModule` when using `GridStateController` and `LocaleModule` when binding grid locale labels.

## 4. Persist state through the backend

- Store persisted user state in the backend; do not use `localStorage` for application state.
- Keep response parsing, validation, serialization, and error handling in a dedicated persistence helper or service.
- Load persisted state with `rxResource()` for Observable loaders or `resource()` for Promise loaders, and expose loading and error signals.
- Route runtime changes through intent methods that update local state and queue serialized backend writes; components never call persistence services directly.
- Load per-user preferences and persisted widget state after session validation and before the first shell render, and reset them on logout.
- Load and prune persisted widget state through `WidgetStateService` and the host `WidgetStateStore`; widgets update typed slices through `PersistedWidgetState<TState>` and never call `/api` endpoints directly.
- Load persisted state with `rxResource()` in the host or `resource()` in widget remotes, mutate through intent methods, and debounce or serialize saves with RxJS operators.
- Persist shared app and workspace catalog records through `/api/apps`, load them with `rxResource()` in `AppCatalogStore`, serialize catalog mutations with RxJS operators, and apply validated server responses; keep per-user preferences, favourites, workspace widgets, widget state, and channels in per-user stores.
- Keep release, launch-gate and pilot-measurement records out of per-user preferences snapshots; release writes require expected revisions so stale writers receive `409` without partial changes, failed validation returns `400` details without mutating state, and fixture seeds reset deterministically through `POST /api/dev/reset`; launch gates and pilot measurements are validated by `npx nx run projects:check` from `configuration/launch-gates.json` and `configuration/measurements/pilot.json`.
- Load shared release and catalogue state through route-scoped stores with `rxResource()`, and serialize mutations through RxJS operators instead of writing from components.
- Gate catalog mutation UI with `AccessService` capability signals such as `canManageApps` and `canManageWorkspaces`, and rely on backend capability checks for enforcement.
- When a catalog app or workspace is deleted, remove dependent per-user state through backend cascade cleanup and shell reconciliation, including favourites, workspace widget layouts, widget state snapshots, open tabs, and app channel selections.
- Persist per-user app channel selections through `/api/me/app-channels`, gate writes with the `switchAppChannel` capability, and sync runtime routing into `InteropService`.
- Keep only the transient PKCE OAuth request in `sessionStorage` between authorize and callback.
- Keep session cookies HttpOnly and never put tokens or secrets in browser storage or exposed global state.

## 5. Debug state

- Give signals, computeds, linked signals, effects, and resources a `debugName` prefixed with the owning component or service.
- Use Angular DevTools signal graph, Injector Tree, Router Tree, and Profiler instead of adding a global store or NgRx for devtools.
- Keep the `__showcase` console bridge guarded by `isDevMode()` and clean it up on destroy.
- Treat store intent methods as the action log for breakpoints and logpoints.

## 6. Update docs and validate

1. Update the owning docs with `doc-manager` when ownership, contracts, files, or behavior change.
   Persisted widget state is documented in `libs/shared-state/docs/widget-state-persistence.md`, grid state in `libs/widget-kit/grid/docs/grid-state.md`, and showcase wiring in `apps/showcase/docs/state-management.md`.
2. Lint and build the affected projects:

    ```sh
    npx nx run-many -t lint -p showcase,shared-state,design-system,testing-utils,widgets-<widget-name> --skip-nx-cache
    npx nx run-many -t build -p showcase,shared-state,design-system,testing-utils,widgets-<widget-name> --skip-nx-cache
    ```

3. For runtime state changes, start the local backend and serve the host and affected remotes, then verify state transitions, host state resets, backend persistence across reload and widget remount, remote loading and retry, and widget actions. Verify per-placement isolation and pruning on persisted widget state, including `tests/widgets/grid-demo.spec.ts`.
4. Verify widget dialog state lifetime with `tests/shell/widget-dialogs.spec.ts`, including synthetic `dialog:<uuid>` identities, session size memory, active tab and workspace closing, and pruned `/api/me/widget-state` slices after close.
5. Run Playwright specs that cover the affected state flow when present (for example `tests/widgets/grid-demo.spec.ts`), and note any validation you did not run.
6. Run `showcase-rubric` when the state change completes an app, workspace, widget, shared package or service change, and include its scores and core or owner requests in the report.

## 7. Report

- The chosen state owner and lifetime.
- Files added or changed, including services, contracts, backend endpoints, persistence helpers, and docs.
- Validation commands run and any runtime checks not run.
