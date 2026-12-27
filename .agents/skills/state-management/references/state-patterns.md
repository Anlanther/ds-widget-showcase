# State Patterns

Use these patterns when implementing state.
The showcase ownership map lives in `apps/showcase/docs/state-management.md`; keep examples and docs aligned with it.

## Ownership quick reference

| State                                 | Owner                       | Location                                                                          | Pattern                                                                                                                          |
| ------------------------------------- | --------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Form drafts, expanded panels, filters | Component                   | Inside the component                                                              | `signal()` and `computed()`                                                                                                      |
| State reset by an input change        | Component                   | Inside the component                                                              | `linkedSignal()` with the input as `source`                                                                                      |
| Feature or route state                | Feature service             | `features/<feature>/state/<domain>/<name>.store.ts`                               | Route-provided service with private signals                                                                                      |
| Shared backend catalog                | Feature service             | `features/<feature>/state/<domain>/<name>.store.ts`                               | Backend-owned records loaded with `rxResource()`; intent methods mutate through a persistence facade and apply server responses  |
| Complex widget-local state            | Component-provided service  | `apps/widgets/<domain>/<widget-group>/<widget>/src/app/state/<name>.store.ts`     | `@Injectable()` store in the widget component `providers`, private signals and intent methods                                    |
| App-wide state                        | Root service                | `core/state/`                                                                     | `@Service()` singleton with readonly signals                                                                                     |
| Cross-remote state                    | `libs/shared-state`         | `libs/shared-state`                                                               | Shared singleton service in `createSharedConfig()`                                                                               |
| Persisted widget state                | Shared service + host store | `libs/shared-state`, `apps/showcase/src/app/core/state/`, widget `src/app/state/` | `WidgetStateService` + `PersistedWidgetState<T>`, keys from `widgetStateKey()`; host loads before mount and prunes on removal    |
| Persisted grid view state             | Widget-kit adapter          | `@widget-kit/grid`, widget `src/app/state/`                                       | `GridStateController` over `WidgetStateService`, keys from `gridStateKey()`; grid payload and sanitization stay in widget-kit    |
| Server data                           | Repository or resource      | `services/` or `libs/shared-state`                                                | `resource()` or cache with invalidation                                                                                          |
| Shared domain data and API calls      | Domain service              | `libs/<domain>-service`                                                           | `@Service()` singleton with signals and cold Observables; `rxResource()` in consumers                                            |
| Navigation selection                  | Router                      | Routes                                                                            | URL params or query params; in-page views such as Apps Directory/My apps are route-backed and stay mounted with `hidden`/`inert` |

Use `state/` as the folder name, not `store/`.
In showcase features, group files under `state/` into domain subdirectories with their persistence and pure helper modules, for example `state/workbench/`, `state/app-channel/`, and `state/app-catalog/`.
Keep shared backend catalog data that every signed-in user reads in its own store, separate from per-user state such as favourites or widget layouts.
In widget remotes, keep a single widget state domain directly in `src/app/state/` and add a `state/<domain>/` subfolder only when the widget owns multiple independent state domains.
Do not create an empty `state/` folder until a feature or widget state store exists.

## Feature service

Keep writable state private, expose readonly signals or computed values, and mutate through intent methods.

```ts
import { Service, computed, signal } from "@angular/core";

interface Goal {
    readonly id: string;
    readonly progress: number;
}

@Service()
export class GoalStore {
    private readonly goalsState = signal<ReadonlyMap<string, Goal>>(new Map());

    readonly goals = this.goalsState.asReadonly();
    readonly goalCount = computed(() => this.goalsState().size);

    updateProgress(id: string, progress: number): void {
        this.goalsState.update((current) => {
            const goal = current.get(id);
            if (!goal) {
                return current;
            }
            const next = new Map(current);
            next.set(id, { ...goal, progress });
            return next;
        });
    }
}
```

Provide feature state on the route when its lifetime should match the route.
Use `@Service()` only for app-wide singletons.

## Shared backend catalog

Backend-owned shared records such as the app and workspace catalog load into a route-scoped store through a dedicated persistence facade.
The store exposes the server records as readonly signals, exposes loading and save errors, and mutates them only through intent methods that call the facade and apply validated server responses.
Serialize catalog mutations with `concatMap` or an equivalent queue so edits apply in submission order.

```ts
// CatalogMutation is this store's private mutation union; AppCatalogPersistence owns HTTP validation.
@Injectable()
export class AppCatalogStore {
    private readonly persistence = inject(AppCatalogPersistence);
    private readonly persisted = rxResource({
        stream: () => this.persistence.load(),
        debugName: "appCatalog.persisted",
    });
    private readonly appsOverride = signal<readonly CatalogApp[] | null>(null, {
        debugName: "appCatalog.appsOverride",
    });
    private readonly mutations = new Subject<CatalogMutation>();

    readonly apps = computed(
        () => this.appsOverride() ?? this.persisted.value() ?? [],
        { debugName: "appCatalog.apps" },
    );
    readonly loaded = computed(
        () =>
            this.appsOverride() !== null ||
            this.persisted.value() !== undefined,
        { debugName: "appCatalog.loaded" },
    );

    createApp(value: AppEditorValue): void {
        this.mutations.next({ kind: "createApp", value });
    }
}
```

- Seed built-in catalog records in the backend, such as `tools/local-backend/catalog/app-catalog.seed.mjs`, instead of defining apps or workspaces in showcase constants.
- Check `AccessService` capability signals such as `canManageApps` and `canManageWorkspaces` before offering mutations in components, and enforce the same capabilities in the backend with `403` responses.
- Keep per-user state such as favourites in a separate store that references catalog IDs; do not copy shared catalog records into per-user snapshots.
- When a catalog record is deleted, prune dependent per-user state through backend cascade cleanup and shell reconciliation, including favourites, widget state, channel selections, and open tabs.
- Migrate per-user catalog-like data into the shared catalog on backend state load, and preserve stable IDs so existing references remain valid.

## Widget-local state service

When a widget remote owns substantial state, such as a resource, editing state, and server paging controllers, provide an `@Injectable()` state service on the widget component instead of keeping every signal in the component.
Component providers give each widget placement its own store instance and destroy it with the component, so state stays isolated across placements and resets on tab close or reload.
Keep the widget store directly in `src/app/state/<name>.store.ts` with companion binding services and pure helpers alongside it; do not add a redundant `<widget>/` folder for a single widget store.

```ts
@Injectable()
export class CoreGridStore {
    private readonly modeState = signal<CoreGridMode>("editable", {
        debugName: "coreGridStore.mode",
    });

    readonly mode = this.modeState.asReadonly();

    setMode(next: CoreGridMode): void {
        this.modeState.set(next);
    }
}

@Component({
    selector: "app-core-grid",
    providers: [CoreGridStore, CoreGridGridSession],
    templateUrl: "./core-grid.html",
})
export class CoreGrid {
    protected readonly store = inject(CoreGridStore);
}
```

Keep the host `input`, template bindings, and host action and channel adaptation in the widget component, and pass the host signal or identity signals and `onAction` into the store for placement-scoped keys and host intents.
Keep imperative AG Grid API access, `GridStateController` instances, and transactions in a companion component-provided binding service so the store owns state and intents rather than grid option wiring.
Do not register a widget-local state service with `@Service()` or in showcase or `@shared-state/shared-state`; `@Service()` is for intentionally shared app-wide singletons.

## Route-scoped widget dialog state

Host-owned widget dialogs use a route-scoped `WidgetDialogStore` in `apps/showcase/src/app/features/workbench/state/widget-dialog/`.
The store owns open dialog instances, synthetic `dialog:<uuid>` widget IDs, session-only size memory keyed by `(appId, widgetType)`, and finalization.

- Derive the active app and workspace from `ShellNavigationStore.activeTab()` and `WorkspaceSelectionStore` with selected-or-first workspace fallback.
- Create a transient `WorkspaceWidget` from catalog metadata when `WidgetDialogOpen` succeeds; never reuse a workspace placement UUID.
- Close open dialogs when the active app tab or selected workspace changes, and finalize remaining instances on route teardown.
- Remember resized dialog dimensions in memory for the shell session; do not persist dialog sizes to the backend in v1.
- Render each instance through a per-instance card that calls `WidgetDialogStore.finalize()` on destroy, after Angular destroys the target widget and its grid and chart controllers flush.
- Clear `SharedStateService` state for `{ widgetId, workspaceId }` and call `WidgetStateStore.removeWidget({ appId, workspaceId, widgetId })` so no dialog state remains in `/api/me/widget-state`.

## Resettable state with linkedSignal

Use `linkedSignal()` when local state is derived from host-supplied widget state but stays writable and must reset when the host state changes.

```ts
private readonly showcaseState = inject(SharedStateService);
private readonly hostState = this.showcaseState.selectWidgetState<GoalsWidgetState>(
    this.widgetId,
    this.workspaceId,
);
protected readonly overrides = linkedSignal<GoalsWidgetState | undefined, Record<string, boolean>>({
    source: this.hostState,
    computation: () => ({}),
});
```

## Host-supplied widget seed state

Showcase seeds non-persisted widget state into the shared `SharedStateService` with mock data, keyed by `workspaceId` and `widgetId`.
Each widget owns its state interface, default state, schema version, parser, and keys under its own `src/app/models/`, `src/app/constants/`, and `src/app/state/`; `@shared-state/shared-state` owns only the generic `SharedStateService` and `WidgetStateSeed<TState>` contract.
Host seeds are fallback state only: a valid persisted widget state snapshot takes precedence over the seed, and an explicitly saved empty state remains authoritative.

```ts
// Widget-owned state in apps/widgets/core/messaging/send-message/src/app/models/send-message.model.ts
import type { InteropMessageType } from "@interop/interop";

export interface SendMessageState {
    readonly type: InteropMessageType;
    readonly text: string;
}

// Widget-owned default in apps/widgets/core/messaging/send-message/src/app/constants/send-message.constants.ts
import { InteropMessageType } from "@interop/interop";

export const SEND_MESSAGE_DEFAULT_STATE: SendMessageState = {
    type: InteropMessageType.Info,
    text: "",
};

// Host seeds opaque non-persisted mock state when a fixture exists
this.state.seedWidgetStates([
    { widgetId: "<widget-uuid>", workspaceId: "studio", state: mockState },
]);

// Widget reads a reactive slice
private readonly hostState = this.showcaseState.selectWidgetState<SendMessageState>(
    this.widgetId,
    this.workspaceId,
);
protected readonly draftText = computed(
    () => this.hostState()?.text ?? SEND_MESSAGE_DEFAULT_STATE.text,
);
```

Keep mock data files in `libs/testing-utils/src/lib/mock-data/` when a widget needs fixtures, as opaque host fixtures that do not import widget state types.
Fixtures are non-persisted fallback seeds used only when no valid persisted widget state exists.
Widgets fall back to their own defaults so standalone remote previews still render.

Use `computed()` for pure derivations and `linkedSignal()` only when the state must reset with its source.

## Async state with resource

Use `rxResource()` from `@angular/core/rxjs-interop` for Observable loaders in the host and `resource()` when a loader must return a Promise; both expose loading, error, resolved, and retry state.
Widget remotes must use `resource()` from `@angular/core` with `firstValueFrom(...)` instead of `rxResource()` because Module Federation does not share the internal Angular `rxjs-interop` chunks; a second copy of Angular's injection-context state throws in the host.

```ts
protected readonly loaded = rxResource({
    params: () => this.widgetKind(),
    stream: ({ params }) => this.loader.load(params),
});

protected retry(): void {
    this.loaded.reload();
}
```

Keep failed loader results uncached so retry can succeed.
Use `DestroyRef` or cancellation for timers, subscriptions, and imperative async work.
Use RxJS operators for debouncing and serializing writes instead of Promise chains or manual timers.

## Shared widget component state

A shared widget component in `@widget-kit/<domain>` keeps only component-local UI state or data loading over a domain service.
See [shared-widget-components.md](../../../../docs/shared-widget-components.md) for placement, package layout, and promotion rules.
Keep transport, fixtures, and shared domain state in `libs/<domain>-service` and register the service in `createSharedConfig()`.
A shared singleton service holds state shared by every widget instance that injects it; keep per-widget mutable state in the widget, or key or provider-scope the service when isolation is required.

```ts
export class QuotePanel {
    readonly instrumentId = input.required<string>();
    private readonly instruments = inject(InstrumentService);
    protected readonly quote = rxResource({
        params: () => this.instrumentId(),
        stream: ({ params }) => this.instruments.getQuote(params),
    });
}
```

The component template uses `quote.isLoading()`, `quote.error()`, and `quote.reload()` for loading, error, and retry states.
Pass IDs, context, and channel identity into shared components through inputs, and adapt their outputs to `host().onAction` in the widget.

## Widget messaging

Use `InteropService`, `injectInterop()`, and the typed message catalog in `@interop/interop` for cross-widget pub/sub instead of importing peer widgets or using an untyped event bus.
App channel selections live in the route-scoped `AppChannelStore`, persist through `/api/me/app-channels`, and sync into `InteropService`.
Private selections resolve to `private:<appId>:<workspaceId>` per workspace; shared colour selections resolve to `shared:<color>` app-wide.

```ts
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";

private readonly interop = injectInterop({
    appId: this.appId,
    workspaceId: this.workspaceId,
    widgetId: this.widgetId,
});

constructor() {
    this.interop.subscribe(InteropMessageType.Info, (message) => {
        // message.payload is typed as InfoMessagePayload
    });
}

this.interop.publish(
    createInteropMessage(InteropMessageType.Info, { text: "Hello" }),
);
```

Read `libs/interop/docs/channels-and-messaging.md` and `libs/interop/docs/message-catalog.md` for the message catalog, routing, cleanup, and host channel flow.

## Widget actions

Widgets send intents to the host instead of mutating host-owned state.

```ts
// Shared contract in @shared-state/shared-state
export type WidgetAction = {
    readonly type: "notify";
    readonly message: string;
};

export type WidgetActionHandler = (action: WidgetAction) => void;
```

A widget declares `onAction = input<WidgetActionHandler | undefined>(undefined)` and calls `this.onAction()?.({ type: "notify", message })`.
The host handles the action in `Workbench` and decides how to apply it.
Add new action variants to `WidgetAction` when a widget needs the host to navigate, persist, or open UI.

## Persisted widget state

Widget-owned persisted state is generic host-remote state.
Widgets create placement-scoped keys from their host input and a stable local state key, restore and validate saved state before the component uses it, and update through `PersistedWidgetState<TState>`:

```ts
// Host: showcase WidgetStateStore loads /api/me/widget-state during session initialization
// and connects persistence to the shared WidgetStateService.

// Widget store
private readonly persisted = new PersistedWidgetState<ReceiveMessageState>({
    service: this.widgetState,
    key: () =>
        widgetStateKey({
            appId: this.identity.appId(),
            workspaceId: this.identity.workspaceId(),
            widgetId: this.identity.widgetId(),
            key: RECEIVE_MESSAGE_STATE_KEY,
        }),
    schemaVersion: RECEIVE_MESSAGE_STATE_SCHEMA_VERSION,
    parse: parseReceiveMessageState,
    fallback: () => RECEIVE_MESSAGE_DEFAULT_STATE,
});
```

- The widget owns the state interface, default, schema version, parser, migrations, and local key.
- `PersistedWidgetState.state` returns valid saved state or the fallback; `set()`, `update()`, and `reset()` write through `WidgetStateService`.
- The host `WidgetStateStore` debounces and serializes backend writes, hydrates before widgets mount, prunes all slices for a removed placement, and resets on logout.
- Dialog instances use the same generic persistence path only while mounted and prune every slice for their synthetic `dialog:<uuid>` identity on close; widgets must treat dialog state as transient.
- Pass a host seed signal through the helper fallback only when a fixture should apply when no saved state exists.
- Grid view state uses the same system through `GridStateController`, `gridStateKey({ appId, workspaceId, widgetId, gridId })`, and `@widget-kit/grid` payload sanitization; do not persist pagination, scroll, focus, selection, or find state.
- Keep AG Grid types inside `@widget-kit/grid`; `@shared-state/shared-state` stays widget-agnostic.

## Backend persistence

Keep backend access, response validation, and serialization in a dedicated persistence helper or service, and expose a service for runtime changes.

```ts
export function parseDesignSystemPreferences(
    value: unknown,
): DesignSystemPreferences {
    // Validate backend payloads and drop invalid values.
}

@Service()
export class DesignSystemPreferencesService {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly http = inject(HttpClient);

    load(): Observable<void> {
        return this.http.get("/api/me/preferences").pipe(
            tap((payload) => this.apply(parseDesignSystemPreferences(payload))),
            map(() => undefined),
        );
    }

    setDensity(density: DsDensity): void {
        this.designSystem.setDensity(density);
        // Queue PUT /api/me/preferences with the updated snapshot.
    }
}
```

Use `provideHttpClient()` and relative `/api` URLs.
Load persisted state with `rxResource()` or `resource()`, mutate through intent methods, and debounce or serialize saves with RxJS operators such as `switchMap` and `concatMap`.
Load per-user preferences after session validation and before the first shell render.
Keep only the transient PKCE OAuth request in `sessionStorage`; do not use `localStorage` for application state.

## Anti-patterns

- A global `AppState` interface, NgRx Store, or NgRx SignalStore for local, feature, or cross-remote state without a documented exception.
- An `effect()` that writes a signal derived from another signal.
- Writable signals exposed publicly or mutable objects shared through readonly signals.
- Widgets importing host application code or mutating host state directly.
- Duplicating router or navigation state in a service.
- Copying server data into long-lived widget signals without a cache or invalidation strategy.
- Timers or subscriptions without cleanup on destroy.
- Unvalidated backend payloads or unguarded browser globals.
- Native `Date.now()` or `new Date()` timestamps and comparisons in state stores or services instead of `DateService`.
- State services placed in `apps/showcase` that remote widgets need to share instead of `libs/shared-state`.
- Widget-specific state types, defaults, or widget kind maps placed in `libs/shared-state`, `libs/interop`, or another widget.
- Shared widget components importing from `apps/showcase` or another widget remote.
- Per-widget mutable state stored in a shared singleton service.
- A widget-local state service declared as a root `@Service()` singleton instead of being provided by the widget component.
- Shared widget components injecting `HttpClient` directly instead of a domain service.
- Using `rxResource()` inside a widget remote instead of `resource()`.
- Storing AG Grid state or widget-specific grid types in showcase or `@shared-state/shared-state` instead of using `WidgetStateService` and `GridStateController`.
- Widget state written directly to `/api` endpoints from a widget, auto-persisting every local signal, or storing widget schemas in the host or shared library.
- Application state stored in `localStorage`.
- Static app or workspace definitions in showcase constants when the backend owns the shared catalog.
- Mixing shared catalog records into per-user snapshots such as favourites or created-app lists.
- Gating admin app or workspace UI by role or group names instead of `AccessService` capability signals.
- Deleting a catalog record without pruning dependent per-user state or keeping its stable ID mutable.
- Auth tokens or secrets stored in browser storage or global state.
- Debug bridges or service instances exposed on `globalThis` outside `isDevMode()`.

## Validation checklist

- The state has one clearly documented owner and lifetime.
- Derived state uses `computed()` or `linkedSignal()`.
- Async state uses `resource()` or explicit cancellation and error handling.
- Cross-remote state lives in `libs/shared-state` and is listed in `createSharedConfig()`.
- Persisted widget state uses placement-scoped keys, loads before widgets mount, validates schema versions in the widget parser, and is pruned when a widget is removed.
- Grid state uses `GridStateController` and placement-scoped grid keys and excludes pagination.
- Shared widget components use domain services or inputs for data and keep transport out of component classes.
- Shared widget components and domain services are registered in `createSharedConfig()` when they hold runtime state or Angular services.
- Shared backend catalog data lives in its own route-scoped store, mutations are capability-gated on the client and enforced by the backend with `403`, and dependent per-user state is pruned on deletion.
- Widgets keep the single `@shared-state/shared-state` host input and emit actions for host intents.
- Each widget owns its state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/`.
- Complex widget-local state lives in a component-provided state service under the widget's `src/app/state/` folder, with grid bindings kept separate from it.
- Persistence validates backend responses and saves through intent methods.
- New signals, computeds, linked signals, effects, and resources have readable `debugName` values.
- Timestamps and date ordering use `DateService` from `@date-service/date-service`, not native Date APIs.
- Lint, build, and runtime checks are run for the affected host and remotes.
