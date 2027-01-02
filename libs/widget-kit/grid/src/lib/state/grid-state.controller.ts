import type {
    ColumnResizedEvent,
    GridApi,
    GridPreDestroyedEvent,
    GridState,
    StateUpdatedEvent,
} from "ag-grid-community";
import type { WidgetStateService } from "@shared-state/shared-state";
import type { GridColumnSpec } from "../columns/grid-column.model";
import {
    buildGridStateSnapshot,
    PERSISTED_GRID_STATE_KEYS,
    selectPersistedGridState,
    serializeGridColumnSpecs,
    type PersistedGridStatePayload,
} from "./grid-state.payload";

const DEFAULT_DEBOUNCE_MS = 350;

const USER_COLUMN_RESIZE_SOURCES: ReadonlySet<string> = new Set([
    "uiColumnResized",
    "uiColumnDragged",
    "columnMenu",
    "contextMenu",
    "toolPanelUi",
]);

export interface GridStateControllerOptions<TData = unknown> {
    readonly api: GridApi<TData>;
    readonly key: string;
    readonly widgetStateService: WidgetStateService;
    readonly getColumnDefinitions?: () =>
        readonly GridColumnSpec<TData>[] | undefined;
    readonly debounceMs?: number;
}

/**
 * Explicit grid state binding for a widget-owned grid.
 * Hooks AG Grid's state API without wrapping the grid component.
 */
export class GridStateController<TData = unknown> {
    private timer: ReturnType<typeof setTimeout> | undefined;
    private pendingPayload: PersistedGridStatePayload | undefined;
    private dirty = false;
    private lastQueuedSerialized: string | undefined;
    private lastWrittenSerialized: string | undefined;
    private latestView: GridState | undefined;
    private userColumnResizePending = false;

    private readonly handleColumnResized = (
        event: ColumnResizedEvent<TData>,
    ): void => {
        if (USER_COLUMN_RESIZE_SOURCES.has(event.source)) {
            this.userColumnResizePending = true;
        }
    };

    constructor(private readonly options: GridStateControllerOptions<TData>) {
        options.api.addEventListener("columnResized", this.handleColumnResized);
    }

    /**
     * Handles AG Grid stateUpdated events, ignoring initialization and API
     * driven updates and only persisting tracked state sections.
     */
    onStateUpdated(event: StateUpdatedEvent<TData>): void {
        if (event.sources.length === 0) {
            return;
        }
        if (
            event.sources.every(
                (source) => source === "gridInitializing" || source === "api",
            )
        ) {
            return;
        }
        const tracked = new Set<string>(PERSISTED_GRID_STATE_KEYS);
        const trackedSources = event.sources.filter((source) =>
            tracked.has(source),
        );
        if (trackedSources.length === 0) {
            return;
        }
        // Flex columns resize automatically when the grid or viewport changes.
        // Only persist sizing when a user resized or auto-sized a column.
        if (
            trackedSources.every((source) => source === "columnSizing") &&
            !this.userColumnResizePending
        ) {
            return;
        }
        if (trackedSources.includes("columnSizing")) {
            this.userColumnResizePending = false;
        }
        const payload = this.toPayload(event.state);
        this.latestView = payload.view;
        if (this.queueSave(payload)) {
            this.dirty = true;
        }
    }

    /**
     * Flushes state on grid destruction when the user has changed persisted
     * state during the session.
     */
    onGridPreDestroyed(event: GridPreDestroyedEvent<TData>): void {
        if (!this.dirty) {
            return;
        }
        this.flush(event.state);
    }

    /**
     * Applies a saved view state once, useful when hydration arrives after grid
     * creation. Callers should only call this before user interaction.
     */
    applySavedState(state: GridState | undefined): void {
        if (!state) {
            return;
        }
        this.options.api.setState(state, ["pagination", "filter"]);
    }

    /**
     * Saves the latest known state immediately and clears the dirty flag.
     */
    flush(state?: GridState): void {
        if (state) {
            this.latestView = selectPersistedGridState(state);
            this.dirty = true;
        }
        if (!this.latestView) {
            return;
        }
        const payload = this.toPayload(this.latestView);
        this.pendingPayload = undefined;
        this.clearTimer();
        this.writeNow(payload);
        this.dirty = false;
    }

    /**
     * Writes any pending debounced state synchronously before the grid is
     * destroyed. Widgets call this before switching away from a grid.
     */
    dispose(): void {
        if (!this.options.api.isDestroyed()) {
            this.options.api.removeEventListener(
                "columnResized",
                this.handleColumnResized,
            );
        }
        if (this.timer !== undefined && this.pendingPayload) {
            this.flush();
            return;
        }
        if (this.dirty) {
            this.flush();
        }
        this.clearTimer();
        this.pendingPayload = undefined;
        this.dirty = false;
    }

    private toPayload(state: GridState): PersistedGridStatePayload {
        const view = selectPersistedGridState(state);
        const columnDefinitions = this.options.getColumnDefinitions?.();
        return {
            view,
            ...(columnDefinitions && columnDefinitions.length > 0
                ? {
                      columnDefinitions:
                          serializeGridColumnSpecs(columnDefinitions),
                  }
                : {}),
        };
    }

    private queueSave(payload: PersistedGridStatePayload): boolean {
        const serialized = JSON.stringify(payload);
        if (serialized === this.lastQueuedSerialized) {
            return false;
        }
        this.lastQueuedSerialized = serialized;
        this.pendingPayload = payload;
        this.clearTimer();
        this.timer = setTimeout(() => {
            this.timer = undefined;
            const pending = this.pendingPayload;
            this.pendingPayload = undefined;
            if (pending) {
                this.writeNow(pending);
            }
        }, this.options.debounceMs ?? DEFAULT_DEBOUNCE_MS);
        return true;
    }

    private writeNow(payload: PersistedGridStatePayload): void {
        const serialized = JSON.stringify(payload);
        this.lastQueuedSerialized = serialized;
        if (serialized === this.lastWrittenSerialized) {
            return;
        }
        this.lastWrittenSerialized = serialized;
        this.options.widgetStateService.update(
            this.options.key,
            buildGridStateSnapshot(payload),
        );
    }

    private clearTimer(): void {
        if (this.timer !== undefined) {
            clearTimeout(this.timer);
            this.timer = undefined;
        }
    }
}
