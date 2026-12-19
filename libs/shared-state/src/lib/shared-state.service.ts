import { Service, computed, signal } from "@angular/core";
import type { Signal } from "@angular/core";
import type { WidgetInstanceInputs } from "./widget-contract";
import type { WidgetStateSnapshot } from "./widget-state";

function widgetStateKey({
    widgetId,
    workspaceId,
}: WidgetInstanceInputs): string {
    return `${workspaceId}::${widgetId}`;
}

/**
 * Shared runtime state container called by the showcase host and read by widget remotes.
 * State is keyed by widget instance identity so the same widget kind can hold different state per workspace.
 */
@Service()
export class SharedStateService {
    private readonly widgetStates = signal<ReadonlyMap<string, unknown>>(
        new Map(),
        { debugName: "sharedState.widgetStates" },
    );

    /**
     * Seeds state for multiple widget instances, typically from host mock data.
     */
    seedWidgetStates(snapshots: readonly WidgetStateSnapshot<unknown>[]): void {
        this.widgetStates.update((current) => {
            const next = new Map(current);
            for (const snapshot of snapshots) {
                next.set(widgetStateKey(snapshot), snapshot.state);
            }
            return next;
        });
    }

    /**
     * Stores state for a single widget instance.
     */
    setWidgetState<TState>(
        instance: WidgetInstanceInputs,
        state: TState,
    ): void {
        this.widgetStates.update((current) => {
            const next = new Map(current);
            next.set(widgetStateKey(instance), state);
            return next;
        });
    }

    /**
     * Reads the current state for a widget instance. Call inside a computed or effect to stay reactive.
     */
    readWidgetState<TState>(
        instance: WidgetInstanceInputs,
    ): TState | undefined {
        return this.widgetStates().get(widgetStateKey(instance)) as
            TState | undefined;
    }

    /**
     * Returns a reactive view of a widget instance's state tied to its identity signals.
     */
    selectWidgetState<TState>(
        widgetId: Signal<string>,
        workspaceId: Signal<string>,
    ): Signal<TState | undefined> {
        return computed(
            () =>
                this.readWidgetState<TState>({
                    widgetId: widgetId(),
                    workspaceId: workspaceId(),
                }),
            { debugName: "sharedState.selectedWidgetState" },
        );
    }

    clearWidgetState(instance: WidgetInstanceInputs): void {
        this.widgetStates.update((current) => {
            const key = widgetStateKey(instance);
            if (!current.has(key)) {
                return current;
            }
            const next = new Map(current);
            next.delete(key);
            return next;
        });
    }

    clearAllWidgetStates(): void {
        this.widgetStates.set(new Map());
    }
}
