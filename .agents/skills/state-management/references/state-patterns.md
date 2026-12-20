# State Patterns

Use these patterns when implementing state.
The current showcase ownership map lives in `apps/showcase/docs/state-management.md`; keep examples and docs aligned with it.

## Ownership quick reference

| State                                 | Owner                  | Location                                            | Pattern                                                                               |
| ------------------------------------- | ---------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Form drafts, expanded panels, filters | Component              | Inside the component                                | `signal()` and `computed()`                                                           |
| State reset by an input change        | Component              | Inside the component                                | `linkedSignal()` with the input as `source`                                           |
| Feature or route state                | Feature service        | `features/<feature>/state/<domain>/<name>.store.ts` | Route-provided service with private signals                                           |
| App-wide state                        | Root service           | `core/state/`                                       | `@Service()` singleton with readonly signals                                          |
| Cross-remote state                    | `libs/shared-state`    | `libs/shared-state`                                 | Shared singleton service in `createSharedConfig()`                                    |
| Server data                           | Repository or resource | `services/` or `libs/shared-state`                  | `resource()` or cache with invalidation                                               |
| Shared domain data and API calls      | Domain service         | `libs/<domain>-service`                             | `@Service()` singleton with signals and cold Observables; `rxResource()` in consumers |
| Navigation selection                  | Router                 | Routes                                              | URL params or query params                                                            |

Use `state/` as the folder name, not `store/`.
Group files under `state/` into domain subdirectories with their persistence and pure helper modules, for example `state/workbench/`, `state/app-channel/`, and `state/workspace-metadata/`.
Do not create an empty `state/` folder until a shared feature store exists.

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

## Host-supplied widget state

Showcase seeds widget state into the shared `SharedStateService` with mock data, keyed by `workspaceId` and `widgetId`.
Each widget owns its state interface, default state, and type guards under its own `src/app/models/` and `src/app/constants/`; `@shared-state/shared-state` owns only the generic `SharedStateService` and `WidgetStateSnapshot<TState>` contract.

```ts
// Widget-owned state in apps/widgets/send-message/src/app/models/send-message.model.ts
export interface SendMessageState {
    readonly type: WidgetMessageType;
    readonly text: string;
}

// Widget-owned default in apps/widgets/send-message/src/app/constants/send-message.constants.ts
export const SEND_MESSAGE_DEFAULT_STATE: SendMessageState = {
    type: "message.info",
    text: "",
};

// Host seeds opaque mock state when a fixture exists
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
The messaging widgets keep their state locally, so the mock state map is currently empty.
Widgets fall back to their own defaults so standalone remote previews still render.

Use `computed()` for pure derivations and `linkedSignal()` only when the state must reset with its source.

## Async state with resource

Use `rxResource()` from `@angular/core/rxjs-interop` for Observable loaders and `resource()` only when a loader must return a Promise; both expose loading, error, resolved, and retry state.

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
Pass IDs, context, and channel identity into shared components through inputs, and adapt their outputs to `onAction` in the widget.

## Widget messaging

Use `WidgetChannelService` and `injectWidgetChannel()` from `@shared-state/shared-state` for cross-widget pub/sub instead of importing peer widgets or using an untyped event bus.
App channel selections live in the route-scoped `AppChannelStore`, persist through `/api/me/app-channels`, and sync into `WidgetChannelService`.
Private selections resolve to `private:<appId>`; shared colour selections resolve to `shared:<color>`.

```ts
private readonly channel = injectWidgetChannel({
    appId: this.appId,
    workspaceId: this.workspaceId,
    widgetId: this.widgetId,
});

constructor() {
    this.channel.subscribe("message.info", (message) => {
        // message.payload is typed for message.info
    });
}
```

Read `libs/shared-state/docs/widget-channels.md` for the message catalog, routing, cleanup, and host channel flow.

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
- State services placed in `apps/showcase` that remote widgets need to share instead of `libs/shared-state`.
- Widget-specific state types, defaults, or widget kind maps placed in `libs/shared-state` or another widget.
- Shared widget components importing from `apps/showcase` or another widget remote.
- Per-widget mutable state stored in a shared singleton service.
- Shared widget components injecting `HttpClient` directly instead of a domain service.
- Application state stored in `localStorage`.
- Auth tokens or secrets stored in browser storage or global state.
- Debug bridges or service instances exposed on `globalThis` outside `isDevMode()`.

## Validation checklist

- The state has one clearly documented owner and lifetime.
- Derived state uses `computed()` or `linkedSignal()`.
- Async state uses `resource()` or explicit cancellation and error handling.
- Cross-remote state lives in `libs/shared-state` and is listed in `createSharedConfig()`.
- Shared widget components use domain services or inputs for data and keep transport out of component classes.
- Shared widget components and domain services are registered in `createSharedConfig()` when they hold runtime state or Angular services.
- Widgets keep the `@shared-state/shared-state` contract inputs and emit actions for host intents.
- Each widget owns its state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/`.
- Persistence validates backend responses and saves through intent methods.
- New signals, computeds, linked signals, effects, and resources have readable `debugName` values.
- Lint, build, and runtime checks are run for the affected host and remotes.
