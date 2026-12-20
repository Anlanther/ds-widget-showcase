import { Service, computed, signal } from "@angular/core";
import type { Signal } from "@angular/core";
import { gridWidgetStatePrefix } from "./grid-state.model";
import type {
    GridStatePersistenceHandler,
    GridStateSnapshot,
    GridWidgetInstanceKey,
} from "./grid-state.model";

/**
 * Shared in-memory grid state container and host persistence bridge.
 * The host connects a persistence handler and hydrates saved snapshots before
 * workspace widgets mount. Standalone previews use the same service without a
 * handler, so saves remain session-only.
 */
@Service()
export class GridStateService {
    private readonly statesState = signal<
        ReadonlyMap<string, GridStateSnapshot>
    >(new Map(), { debugName: "gridState.states" });
    private readonly handlerState = signal<GridStatePersistenceHandler | null>(
        null,
        { debugName: "gridState.handler" },
    );
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "gridState.saveError",
    });

    readonly states = this.statesState.asReadonly();
    readonly connected = computed(() => this.handlerState() !== null, {
        debugName: "gridState.connected",
    });
    readonly saveError = this.saveErrorState.asReadonly();

    /**
     * Registers the host persistence handler. Disconnecting only clears the
     * handler when it is still the active one.
     */
    connect(handler: GridStatePersistenceHandler): () => void {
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
    hydrate(states: ReadonlyMap<string, GridStateSnapshot>): void {
        this.saveErrorState.set(null);
        this.statesState.set(new Map(states));
    }

    /**
     * Reads a snapshot for a key. Call inside a computed or effect to stay
     * reactive.
     */
    stateFor(key: string): GridStateSnapshot | undefined {
        return this.statesState().get(key);
    }

    /**
     * Returns a reactive view of one grid's snapshot.
     */
    selectGridState(key: string): Signal<GridStateSnapshot | undefined> {
        return computed(() => this.statesState().get(key), {
            debugName: "gridState.selectedGridState",
        });
    }

    /**
     * Updates one grid snapshot and queues a host persistence write.
     */
    update(key: string, snapshot: GridStateSnapshot): void {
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
     * Removes one grid snapshot and queues a host persistence write.
     */
    removeGridState(key: string): void {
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
     * Removes every grid snapshot belonging to a widget instance, used when a
     * widget is removed from a workspace.
     */
    removeWidgetStates(instance: GridWidgetInstanceKey): void {
        const prefix = `${gridWidgetStatePrefix(instance)}:`;
        const current = this.statesState();
        const next = new Map<string, GridStateSnapshot>();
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
        instance: GridWidgetInstanceKey,
    ): Readonly<Record<string, GridStateSnapshot>> {
        const prefix = `${gridWidgetStatePrefix(instance)}:`;
        const result: Record<string, GridStateSnapshot> = {};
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
    replace(states: ReadonlyMap<string, GridStateSnapshot>): void {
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
     * Clears session grid state on logout without writing to the backend.
     */
    reset(): void {
        this.statesState.set(new Map());
        this.saveErrorState.set(null);
    }
}
