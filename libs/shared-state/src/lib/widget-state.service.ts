import { Service, computed, signal } from "@angular/core";
import type { Signal } from "@angular/core";
import { widgetInstanceStatePrefix } from "./widget-state.model";
import type {
    WidgetInstanceStateKey,
    WidgetStatePersistenceHandler,
    WidgetStateSnapshot,
} from "./widget-state.model";

/**
 * Shared in-memory widget state container and host persistence bridge.
 * The host connects a persistence handler and hydrates saved widget state
 * before workspace widgets mount. Standalone previews use the same service
 * without a handler, so saves remain session-only.
 */
@Service()
export class WidgetStateService {
    private readonly statesState = signal<
        ReadonlyMap<string, WidgetStateSnapshot>
    >(new Map(), { debugName: "widgetState.states" });
    private readonly handlerState = signal<WidgetStatePersistenceHandler | null>(
        null,
        { debugName: "widgetState.handler" },
    );
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "widgetState.saveError",
    });

    readonly states = this.statesState.asReadonly();
    readonly connected = computed(() => this.handlerState() !== null, {
        debugName: "widgetState.connected",
    });
    readonly saveError = this.saveErrorState.asReadonly();

    /**
     * Registers the host persistence handler. Disconnecting only clears the
     * handler when it is still the active one.
     */
    connect(handler: WidgetStatePersistenceHandler): () => void {
        this.handlerState.set(handler);
        return () => {
            if (this.handlerState() === handler) {
                this.handlerState.set(null);
            }
        };
    }

    /**
     * Replaces the loaded snapshots without triggering a persistence write.
     */
    hydrate(states: ReadonlyMap<string, WidgetStateSnapshot>): void {
        this.saveErrorState.set(null);
        this.statesState.set(new Map(states));
    }

    /**
     * Reads a snapshot for a key. Call inside a computed or effect to stay
     * reactive.
     */
    stateFor(key: string): WidgetStateSnapshot | undefined {
        return this.statesState().get(key);
    }

    /**
     * Returns a reactive view of one widget state snapshot.
     */
    selectState(key: string): Signal<WidgetStateSnapshot | undefined> {
        return computed(() => this.statesState().get(key), {
            debugName: "widgetState.selectedState",
        });
    }

    /**
     * Updates one widget state snapshot and queues a host persistence write.
     */
    update(key: string, snapshot: WidgetStateSnapshot): void {
        const current = this.statesState();
        if (current.get(key) === snapshot) {
            return;
        }
        const next = new Map(current);
        next.set(key, snapshot);
        this.statesState.set(next);
        this.handlerState()?.persist(next);
    }

    /**
     * Removes one widget state snapshot and queues a host persistence write.
     */
    removeState(key: string): void {
        const current = this.statesState();
        if (!current.has(key)) {
            return;
        }
        const next = new Map(current);
        next.delete(key);
        this.statesState.set(next);
        this.handlerState()?.persist(next);
    }

    /**
     * Removes every snapshot belonging to a widget instance, used when a widget
     * is removed from a workspace.
     */
    removeWidgetStates(instance: WidgetInstanceStateKey): void {
        const prefix = `${widgetInstanceStatePrefix(instance)}:`;
        const current = this.statesState();
        const next = new Map<string, WidgetStateSnapshot>();
        let changed = false;
        for (const [key, snapshot] of current) {
            if (key.startsWith(prefix)) {
                changed = true;
                continue;
            }
            next.set(key, snapshot);
        }
        if (!changed) {
            return;
        }
        this.statesState.set(next);
        this.handlerState()?.persist(next);
    }

    /**
     * Returns the keyed snapshot map for a widget instance.
     */
    snapshotsForWidget(
        instance: WidgetInstanceStateKey,
    ): Readonly<Record<string, WidgetStateSnapshot>> {
        const prefix = `${widgetInstanceStatePrefix(instance)}:`;
        const result: Record<string, WidgetStateSnapshot> = {};
        for (const [key, snapshot] of this.statesState()) {
            if (key.startsWith(prefix)) {
                result[key] = snapshot;
            }
        }
        return result;
    }

    /**
     * Replaces all snapshots, used by tests and host hydration helpers.
     */
    replace(states: ReadonlyMap<string, WidgetStateSnapshot>): void {
        this.statesState.set(new Map(states));
    }

    /**
     * Reports the result of a host persistence write and clears the error on
     * success.
     */
    reportSaveError(message: string | null): void {
        this.saveErrorState.set(message);
    }

    /**
     * Clears session widget state on logout without writing to the backend.
     */
    reset(): void {
        this.statesState.set(new Map());
        this.saveErrorState.set(null);
    }
}
