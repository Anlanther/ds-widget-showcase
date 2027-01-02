import {
    Injectable,
    computed,
    inject,
    linkedSignal,
    resource,
    signal,
    untracked,
} from "@angular/core";
import type { Signal } from "@angular/core";
import { firstValueFrom } from "rxjs";
import type {
    InventoryAlbum,
    InventoryStatus,
} from "@core-demo-service/core-demo-service";
import { CoreDemoService } from "@core-demo-service/core-demo-service";
import { WidgetStateService } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import type { GridCellActionEvent } from "@widget-kit/grid";
import { gridStateKey, initialGridStateFromSnapshot } from "@widget-kit/grid";
import {
    GRID_DEMO_INVENTORY_COLUMN_IDS,
    GRID_DEMO_INVENTORY_GRID_ID,
} from "../constants/grid-demo-inventory.constants";
import { gridDemoErrorMessage } from "../utils/grid-demo-error.utils";

export type GridDemoInventoryStatusFilter = "all" | InventoryStatus;

@Injectable()
export class GridDemoInventoryStore {
    private readonly service = inject(CoreDemoService);
    private readonly widgetStateService = inject(WidgetStateService);
    private hostInputs: Signal<WidgetHostInputs> | undefined;

    private readonly simulateFailureState = signal(false, {
        debugName: "gridDemoInventoryStore.simulateFailure",
    });
    private readonly statusFilterState =
        signal<GridDemoInventoryStatusFilter>("all", {
            debugName: "gridDemoInventoryStore.statusFilter",
        });
    private readonly quickSearchState = signal("", {
        debugName: "gridDemoInventoryStore.quickSearch",
    });

    readonly simulateFailure = this.simulateFailureState.asReadonly();
    readonly statusFilter = this.statusFilterState.asReadonly();
    readonly quickSearch = this.quickSearchState.asReadonly();

    private readonly albumsResource = resource({
        loader: () =>
            firstValueFrom(
                this.service.listInventoryAlbums({
                    simulateFailure: untracked(() =>
                        this.simulateFailureState(),
                    ),
                }),
            ),
        debugName: "gridDemoInventoryStore.albums",
    });

    private readonly baseRows = computed<InventoryAlbum[]>(
        () => {
            if (this.albumsResource.error()) {
                return [];
            }
            return [...(this.albumsResource.value() ?? [])];
        },
        { debugName: "gridDemoInventoryStore.baseRows" },
    );

    private readonly rows = linkedSignal<InventoryAlbum[]>(
        () => [...this.baseRows()],
        { debugName: "gridDemoInventoryStore.rows" },
    );

    readonly visibleRows = computed<InventoryAlbum[]>(
        () => {
            const status = this.statusFilterState();
            const search = this.quickSearchState().trim().toLowerCase();
            return this.rows().filter((album) => {
                if (status !== "all" && album.status !== status) {
                    return false;
                }
                if (!search) {
                    return true;
                }
                return [
                    album.product,
                    album.artist,
                    album.category,
                    album.year,
                ].some((value) => value.toLowerCase().includes(search));
            });
        },
        { debugName: "gridDemoInventoryStore.visibleRows" },
    );
    readonly loading = this.albumsResource.isLoading;
    readonly error = computed(
        () =>
            gridDemoErrorMessage(
                this.albumsResource.error(),
                "Inventory could not be loaded.",
            ),
        { debugName: "gridDemoInventoryStore.error" },
    );

    readonly gridKey = computed(
        () => {
            const host = this.requireHost();
            return gridStateKey({
                appId: host.appId,
                workspaceId: host.workspaceId,
                widgetId: host.widgetId,
                gridId: GRID_DEMO_INVENTORY_GRID_ID,
            });
        },
        { debugName: "gridDemoInventoryStore.gridKey" },
    );

    readonly initialState = computed(
        () =>
            initialGridStateFromSnapshot(
                this.widgetStateService.stateFor(this.gridKey()),
                GRID_DEMO_INVENTORY_COLUMN_IDS,
            ),
        { debugName: "gridDemoInventoryStore.initialState" },
    );

    connectHost(host: Signal<WidgetHostInputs>): void {
        this.hostInputs = host;
    }

    setSimulateFailure(value: boolean): void {
        if (this.simulateFailureState() === value) {
            return;
        }
        this.simulateFailureState.set(value);
        this.albumsResource.reload();
    }

    retry(): void {
        this.albumsResource.reload();
    }

    setStatusFilter(value: unknown): void {
        if (
            value === "all" ||
            value === "active" ||
            value === "paused" ||
            value === "outOfStock"
        ) {
            this.statusFilterState.set(value);
        }
    }

    setQuickSearch(value: string): void {
        this.quickSearchState.set(value);
    }

    updateIncoming(albumId: string, value: unknown): void {
        const numeric = Number(value);
        if (!Number.isFinite(numeric) || numeric < 0) {
            return;
        }
        this.rows.update((rows) =>
            rows.map((album) =>
                album.id === albumId
                    ? { ...album, incoming: Math.round(numeric) }
                    : album,
            ),
        );
    }

    handleCellAction(
        event: GridCellActionEvent<InventoryAlbum>,
    ): string {
        const album = event.data;
        const reference = album?.product ?? event.rowId;
        if (!album) {
            return reference;
        }
        if (event.actionId === "remove") {
            this.rows.update((rows) =>
                rows.filter((item) => item.id !== album.id),
            );
            return reference;
        }
        if (event.actionId === "toggle-selling") {
            const nextStatus: InventoryStatus =
                album.status !== "paused"
                    ? "paused"
                    : album.available > 0
                      ? "active"
                      : "outOfStock";
            this.rows.update((rows) =>
                rows.map((item) =>
                    item.id === album.id
                        ? { ...item, status: nextStatus }
                        : item,
                ),
            );
        }
        return reference;
    }

    private requireHost(): WidgetHostInputs {
        if (!this.hostInputs) {
            throw new Error(
                "GridDemoInventoryStore.connectHost() must be called before reading placement state.",
            );
        }
        return this.hostInputs();
    }
}
