import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    resource,
    signal,
    untracked,
} from "@angular/core";
import { firstValueFrom, throwError } from "rxjs";
import type { Observable } from "rxjs";
import {
    GridStateService,
    HostCommandService,
    gridStateKey,
} from "@shared-state/shared-state";
import {
    OrderService,
    type Order,
    type OrderStatus,
    type OrderUpdate,
} from "@order-service/order-service";
import {
    GridEditController,
    GridInfiniteQueryController,
    initialGridStateFromSnapshot,
    resolveGridColumns,
    restoreGridColumnSpecs,
    validateGridValue,
    type GridColumnSpec,
    type GridEditBulkRecord,
    type GridEditChange,
    type GridEditRecord,
    type GridPage,
    type GridQuery,
} from "@widget-kit/grid";
import {
    CORE_GRID_COLUMN_IDS,
    CORE_GRID_EDITABLE_GRID_ID,
    CORE_GRID_ORDER_COLUMN_SPECS,
    CORE_GRID_ORDER_STATUS_VALUES,
    CORE_GRID_SERVER_GRID_ID,
} from "../constants/core-grid.constants";
import type {
    CoreGridBulkColumn,
    CoreGridBulkEditPlan,
    CoreGridHostContext,
    CoreGridMode,
} from "../models/core-grid.model";
import { toOrderPageQuery } from "./order-query.mapper";

@Injectable()
export class CoreGridStore {
    private readonly orders = inject(OrderService);
    private readonly gridStateService = inject(GridStateService);
    private readonly hostCommands = inject(HostCommandService);
    private readonly destroyRef = inject(DestroyRef);

    private hostContext: CoreGridHostContext | undefined;
    private revertRowsHandler: ((rows: readonly Order[]) => void) | undefined;

    private readonly modeState = signal<CoreGridMode>("editable", {
        debugName: "coreGridStore.mode",
    });
    private readonly simulateSaveFailureState = signal(false, {
        debugName: "coreGridStore.simulateSaveFailure",
    });
    private readonly editMessageState = signal<string | null>(null, {
        debugName: "coreGridStore.editMessage",
    });
    private readonly bulkColumnState = signal<CoreGridBulkColumn>("status", {
        debugName: "coreGridStore.bulkColumn",
    });
    private readonly bulkValueState = signal("filled", {
        debugName: "coreGridStore.bulkValue",
    });
    private readonly bulkErrorState = signal<string | null>(null, {
        debugName: "coreGridStore.bulkError",
    });
    private readonly symbolHeaderTickerState = signal(false, {
        debugName: "coreGridStore.symbolHeaderTicker",
    });
    private readonly instrumentHiddenState = signal(false, {
        debugName: "coreGridStore.instrumentHidden",
    });
    private readonly editableColumnSpecsState = signal<
        readonly GridColumnSpec<Order>[]
    >(CORE_GRID_ORDER_COLUMN_SPECS, {
        debugName: "coreGridStore.editableColumnSpecs",
    });

    readonly mode = this.modeState.asReadonly();
    readonly simulateSaveFailure = this.simulateSaveFailureState.asReadonly();
    readonly editMessage = this.editMessageState.asReadonly();
    readonly bulkColumn = this.bulkColumnState.asReadonly();
    readonly bulkValue = this.bulkValueState.asReadonly();
    readonly bulkError = this.bulkErrorState.asReadonly();
    readonly symbolHeaderTicker = this.symbolHeaderTickerState.asReadonly();
    readonly instrumentHidden = this.instrumentHiddenState.asReadonly();
    readonly editableColumnSpecs = this.editableColumnSpecsState.asReadonly();

    private readonly ordersResource = resource({
        loader: () => firstValueFrom(this.orders.listOrders()),
        debugName: "coreGridStore.orders",
    });
    readonly editableRows = computed<Order[]>(
        () => [...(this.ordersResource.value() ?? [])],
        { debugName: "coreGridStore.editableRows" },
    );
    readonly ordersLoading = this.ordersResource.isLoading;
    readonly ordersError = computed(() => {
        const error = this.ordersResource.error();
        return error
            ? error instanceof Error
                ? error.message
                : "Orders could not be loaded."
            : null;
    }, { debugName: "coreGridStore.ordersError" });

    readonly editableGridKey = computed(
        () =>
            gridStateKey({
                appId: this.host.appId(),
                workspaceId: this.host.workspaceId(),
                widgetId: this.host.widgetId(),
                gridId: CORE_GRID_EDITABLE_GRID_ID,
            }),
        { debugName: "coreGridStore.editableGridKey" },
    );
    readonly serverGridKey = computed(
        () =>
            gridStateKey({
                appId: this.host.appId(),
                workspaceId: this.host.workspaceId(),
                widgetId: this.host.widgetId(),
                gridId: CORE_GRID_SERVER_GRID_ID,
            }),
        { debugName: "coreGridStore.serverGridKey" },
    );
    private readonly initialEditableColumnSpecs = computed<
        readonly GridColumnSpec<Order>[]
    >(
        () => {
            const snapshot = untracked(() =>
                this.gridStateService.stateFor(this.editableGridKey()),
            );
            return restoreGridColumnSpecs(
                CORE_GRID_ORDER_COLUMN_SPECS,
                snapshot,
            );
        },
        { debugName: "coreGridStore.initialEditableColumnSpecs" },
    );
    readonly editableColumnDefs = computed(
        () =>
            resolveGridColumns(this.initialEditableColumnSpecs(), {
                gridId: CORE_GRID_EDITABLE_GRID_ID,
            }),
        { debugName: "coreGridStore.editableColumnDefs" },
    );
    readonly editableInitialState = computed(
        () =>
            initialGridStateFromSnapshot(
                this.gridStateService.stateFor(this.editableGridKey()),
                CORE_GRID_COLUMN_IDS,
            ),
        { debugName: "coreGridStore.editableInitialState" },
    );
    readonly serverInitialState = computed(
        () =>
            initialGridStateFromSnapshot(
                this.gridStateService.stateFor(this.serverGridKey()),
                CORE_GRID_COLUMN_IDS,
            ),
        { debugName: "coreGridStore.serverInitialState" },
    );

    readonly serverQuery = new GridInfiniteQueryController<Order>({
        fetchPage: (query) => this.fetchServerPage(query),
        pageSize: 5,
    });

    readonly editController = new GridEditController<Order>({
        saveChanges: (changes) => this.saveOrderChanges(changes),
        validate: (change) => {
            const spec = this.editableColumnSpecsState().find(
                (candidate) => candidate.id === change.colId,
            );
            if (!spec?.editor?.validators?.length) {
                return null;
            }
            return (
                validateGridValue(
                    spec,
                    change.newValue,
                    change.originalRow,
                )[0] ?? null
            );
        },
        onRevert: (rows) => this.revertRowsHandler?.(rows),
        onSaved: () => {
            this.editMessageState.set("Changes saved.");
            this.ordersResource.reload();
            this.serverQuery.refresh();
        },
        onSaveError: (message) => this.notifySaveError(message),
    });

    constructor() {
        this.destroyRef.onDestroy(() => {
            this.editController.dispose();
            this.serverQuery.dispose();
        });
    }

    connectHost(context: CoreGridHostContext): void {
        this.hostContext = context;
    }

    registerRowReverter(handler: (rows: readonly Order[]) => void): void {
        this.revertRowsHandler = handler;
    }

    setMode(next: CoreGridMode): void {
        if (this.modeState() === next) {
            return;
        }
        this.editMessageState.set(null);
        this.bulkErrorState.set(null);
        this.modeState.set(next);
    }

    setSimulateSaveFailure(value: boolean): void {
        this.simulateSaveFailureState.set(value);
    }

    setBulkValue(value: string): void {
        this.bulkValueState.set(value);
    }

    selectBulkColumn(value: unknown): void {
        if (value === "status" || value === "quantity") {
            this.bulkColumnState.set(value);
            this.bulkValueState.set(value === "status" ? "filled" : "100");
            this.bulkErrorState.set(null);
        }
    }

    clearEditMessage(): void {
        this.editMessageState.set(null);
    }

    reportBulkError(message: string): void {
        this.bulkErrorState.set(message);
    }

    prepareBulkEdit(): CoreGridBulkEditPlan | null {
        const columnId = this.bulkColumnState();
        const raw = this.bulkValueState().trim();
        if (columnId === "status") {
            if (!CORE_GRID_ORDER_STATUS_VALUES.includes(raw as OrderStatus)) {
                this.bulkErrorState.set(
                    `Status must be one of: ${CORE_GRID_ORDER_STATUS_VALUES.join(", ")}.`,
                );
                return null;
            }
            this.bulkErrorState.set(null);
            return { columnId, field: "status", value: raw as OrderStatus };
        }
        const quantity = Number(raw);
        if (!Number.isFinite(quantity) || quantity < 1 || quantity > 1_000_000) {
            this.bulkErrorState.set(
                "Quantity must be between 1 and 1,000,000.",
            );
            return null;
        }
        this.bulkErrorState.set(null);
        return { columnId, field: "quantity", value: quantity };
    }

    recordEdit(record: GridEditRecord<Order>): void {
        this.editController.recordEdit(record);
    }

    recordBulkEdit(records: readonly GridEditBulkRecord<Order>[]): void {
        this.editController.recordBulkEdit(records);
    }

    revertEdits(): void {
        this.editController.revert();
        this.editMessageState.set("Changes reverted.");
    }

    restoreEditableColumns(instrumentHidden: boolean): void {
        const specs = this.initialEditableColumnSpecs();
        this.editableColumnSpecsState.set(specs);
        this.symbolHeaderTickerState.set(
            specs.find((spec) => spec.id === "instrumentSymbol")?.header ===
                "Ticker",
        );
        this.instrumentHiddenState.set(instrumentHidden);
    }

    toggleSymbolHeaderSpecs(): readonly GridColumnSpec<Order>[] {
        const next = !this.symbolHeaderTickerState();
        this.symbolHeaderTickerState.set(next);
        const specs = this.editableColumnSpecsState().map((spec) =>
            spec.id === "instrumentSymbol"
                ? { ...spec, header: next ? "Ticker" : "Symbol" }
                : spec,
        );
        this.editableColumnSpecsState.set(specs);
        return specs;
    }

    toggleInstrumentHidden(): boolean {
        const hidden = !this.instrumentHiddenState();
        this.instrumentHiddenState.set(hidden);
        return hidden;
    }

    setServerPage(pageIndex: number, pageSize: number): void {
        if (pageSize !== this.serverQuery.pageSize()) {
            this.serverQuery.setPageSize(pageSize);
            return;
        }
        this.serverQuery.goToPage(pageIndex);
    }

    retryOrders(): void {
        this.ordersResource.reload();
    }

    private get host(): CoreGridHostContext {
        if (!this.hostContext) {
            throw new Error(
                "CoreGridStore.connectHost() must be called before reading widget placement state.",
            );
        }
        return this.hostContext;
    }

    private saveOrderChanges(
        changes: readonly GridEditChange<Order>[],
    ): ReturnType<OrderService["saveOrders"]> {
        const updates = new Map<string, OrderUpdate>();
        for (const change of changes) {
            const current = updates.get(change.rowId) ?? {
                id: change.rowId,
            };
            if (change.colId === "status") {
                updates.set(change.rowId, {
                    ...current,
                    status: change.newValue as OrderStatus,
                });
            } else if (change.colId === "quantity") {
                updates.set(change.rowId, {
                    ...current,
                    quantity: Number(change.newValue),
                });
            } else if (change.colId === "limitPrice") {
                const value = change.newValue;
                updates.set(change.rowId, {
                    ...current,
                    limitPrice:
                        value === null || value === undefined || value === ""
                            ? null
                            : Number(value),
                });
            }
        }
        return this.orders.saveOrders(Array.from(updates.values()), {
            simulateFailure: this.simulateSaveFailureState(),
        });
    }

    private notifySaveError(message: string): void {
        this.editMessageState.set(null);
        const result = this.hostCommands.execute({
            type: "notification.show",
            notification: {
                title: "Grid save failed",
                message,
                variant: "danger",
                surface: "both",
            },
        });
        if (!result.ok) {
            this.host.onAction()?.({ type: "notify", message });
        }
    }

    private fetchServerPage(query: GridQuery): Observable<GridPage<Order>> {
        try {
            const orderQuery = toOrderPageQuery(query);
            return this.orders.listOrdersPage(orderQuery);
        } catch (error: unknown) {
            return throwError(() => error);
        }
    }
}
