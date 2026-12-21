import { computed } from "@angular/core";
import type { Signal } from "@angular/core";
import type { WidgetStateService } from "./widget-state.service";

export interface PersistedWidgetStateOptions<TState> {
    readonly service: WidgetStateService;
    readonly key: () => string;
    readonly schemaVersion: number;
    readonly parse: (
        state: unknown,
        schemaVersion: number,
    ) => TState | undefined;
    readonly fallback: () => TState;
    readonly debugName?: string;
}

/**
 * Typed widget-owned persisted state slice.
 * The widget owns the key, schema version, parser, migrations, and fallback.
 * Reads resolve persisted state first, then the fallback, and writes update the
 * shared service so the host persistence store can queue the backend save.
 */
export class PersistedWidgetState<TState> {
    readonly state: Signal<TState>;

    constructor(private readonly options: PersistedWidgetStateOptions<TState>) {
        this.state = computed(
            () => {
                const snapshot = options.service.stateFor(options.key());
                const parsed = snapshot
                    ? options.parse(snapshot.state, snapshot.schemaVersion)
                    : undefined;
                return parsed ?? options.fallback();
            },
            {
                debugName:
                    options.debugName ?? "persistedWidgetState.state",
            },
        );
    }

    set(next: TState): void {
        this.options.service.update(this.options.key(), {
            schemaVersion: this.options.schemaVersion,
            state: next,
        });
    }

    update(updater: (current: TState) => TState): void {
        this.set(updater(this.state()));
    }

    reset(): void {
        this.options.service.removeState(this.options.key());
    }
}
