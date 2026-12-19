# State Patterns

Use these patterns when implementing state.
The current showcase ownership map lives in `apps/showcase/docs/state-management.md`; keep examples and docs aligned with it.

## Ownership quick reference

| State                                 | Owner                  | Location                                   | Pattern                                            |
| ------------------------------------- | ---------------------- | ------------------------------------------ | -------------------------------------------------- |
| Form drafts, expanded panels, filters | Component              | Inside the component                       | `signal()` and `computed()`                        |
| State reset by an input change        | Component              | Inside the component                       | `linkedSignal()` with the input as `source`        |
| Feature or route state                | Feature service        | `features/<feature>/state/<name>.store.ts` | Route-provided service with private signals        |
| App-wide state                        | Root service           | `core/state/`                              | `@Service()` singleton with readonly signals       |
| Cross-remote state                    | `libs/shared-state`    | `libs/shared-state`                        | Shared singleton service in `createSharedConfig()` |
| Server data                           | Repository or resource | `services/` or `libs/shared-state`         | `resource()` or cache with invalidation            |
| Navigation selection                  | Router                 | Routes                                     | URL params or query params                         |

Use `state/` as the folder name, not `store/`.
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
// Widget-owned state in apps/widgets/stats/src/app/models/stat-item.model.ts
export interface StatsWidgetState {
    readonly stats: readonly StatItem[];
}

// Widget-owned default in apps/widgets/stats/src/app/constants/stats.constants.ts
export const DEFAULT_STATS_WIDGET_STATE: StatsWidgetState = { stats: [] };

// Host seeds opaque mock state in Workbench
this.state.seedWidgetStates([
    { widgetId: "studio-pulse", workspaceId: "studio", state: mockStats },
]);

// Widget reads a reactive slice
private readonly hostState = this.showcaseState.selectWidgetState<StatsWidgetState>(
    this.widgetId,
    this.workspaceId,
);
protected readonly stats = computed(
    () => this.hostState()?.stats ?? DEFAULT_STATS_WIDGET_STATE.stats,
);
```

Keep mock data files in `libs/testing-utils/src/lib/mock-data/`, one per widget remote, as opaque host fixtures that do not import widget state types.
Widgets fall back to their own defaults so standalone remote previews still render.

Use `computed()` for pure derivations and `linkedSignal()` only when the state must reset with its source.

## Async state with resource

Use `resource()` for read operations that expose loading, error, resolved, and retry state.

```ts
protected readonly loaded = resource({
    params: () => this.widgetKind(),
    loader: ({ params }) => this.loader.load(params),
});

protected retry(): void {
    this.loaded.reload();
}
```

Keep failed loader promises uncached so retry can succeed.
Use `DestroyRef` or cancellation for timers, subscriptions, and imperative async work.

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

    load(): Promise<void> {
        return firstValueFrom(this.http.get("/api/me/preferences")).then(
            (payload) => this.apply(parseDesignSystemPreferences(payload)),
        );
    }

    setDensity(density: DsDensity): void {
        this.designSystem.setDensity(density);
        // Queue PUT /api/me/preferences with the updated snapshot.
    }
}
```

Use `provideHttpClient()` and relative `/api` URLs.
Load persisted state with `resource()`, mutate through intent methods, and serialize or debounce saves.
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
- Application state stored in `localStorage`.
- Auth tokens or secrets stored in browser storage or global state.
- Debug bridges or service instances exposed on `globalThis` outside `isDevMode()`.

## Validation checklist

- The state has one clearly documented owner and lifetime.
- Derived state uses `computed()` or `linkedSignal()`.
- Async state uses `resource()` or explicit cancellation and error handling.
- Cross-remote state lives in `libs/shared-state` and is listed in `createSharedConfig()`.
- Widgets keep the `@shared-state/shared-state` contract inputs and emit actions for host intents.
- Each widget owns its state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/`.
- Persistence validates backend responses and saves through intent methods.
- New signals, computeds, linked signals, effects, and resources have readable `debugName` values.
- Lint, build, and runtime checks are run for the affected host and remotes.
