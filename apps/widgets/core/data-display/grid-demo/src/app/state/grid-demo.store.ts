import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    resource,
    signal,
    untracked,
} from "@angular/core";
import type { Signal } from "@angular/core";
import { firstValueFrom, throwError } from "rxjs";
import type { Observable } from "rxjs";
import { HostCommandService, HostCommandType } from "@interop/interop";
import { WidgetStateService } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import {
    CoreDemoService,
    type Order,
} from "@core-demo-service/core-demo-service";
import {
    GridEditController,
    GridInfiniteQueryController,
    validateGridValue,
    type GridColumnSpec,
    type GridEditBulkRecord,
    type GridEditRecord,
    type GridPage,
    type GridQuery,
} from "@widget-kit/grid";
import { GRID_DEMO_EDITABLE_ORDER_COLUMN_SPECS } from "../constants/grid-demo.constants";
import type {
    GridDemoBulkColumn,
    GridDemoBulkEditPlan,
    GridDemoMode,
    GridDemoStepDialogKind,
    GridDemoStepDialogState,
} from "../models/grid-demo.model";
import {
    defaultBulkColumnValue,
    resolveGridDemoBulkEditPlan,
} from "./grid-demo-bulk-edit";
import {
    isSymbolHeaderTicker,
    resolveGridDemoEditableColumnDefs,
    toggleSymbolHeaderSpecs,
} from "./grid-demo-columns";
import {
    editableGridKey,
    initialEditableColumnSpecs as restoreInitialEditableColumnSpecs,
    initialGridState,
    ordersErrorMessage,
    serverGridKey,
} from "./grid-demo-state";
import { toOrderPageQuery } from "./order-query.mapper";
import { toOrderUpdates } from "./order-edit.mapper";

@Injectable()
export class GridDemoStore {
    private readonly orders = inject(CoreDemoService);
    private readonly widgetStateService = inject(WidgetStateService);
    private readonly hostCommands = inject(HostCommandService);
    private readonly destroyRef = inject(DestroyRef);

    private hostInputs: Signal<WidgetHostInputs> | undefined;
    private revertRowsHandler: ((rows: readonly Order[]) => void) | undefined;

    private readonly modeState = signal<GridDemoMode>("editable", {
        debugName: "gridDemoStore.mode",
    });
    private readonly editModeState = signal(false, {
        debugName: "gridDemoStore.editMode",
    });
    private readonly simulateSaveFailureState = signal(false, {
        debugName: "gridDemoStore.simulateSaveFailure",
    });
    private readonly simulateQueryFailureState = signal(false, {
        debugName: "gridDemoStore.simulateQueryFailure",
    });
    private readonly editMessageState = signal<string | null>(null, {
        debugName: "gridDemoStore.editMessage",
    });
    private readonly bulkColumnState = signal<GridDemoBulkColumn>("status", {
        debugName: "gridDemoStore.bulkColumn",
    });
    private readonly bulkValueState = signal("filled", {
        debugName: "gridDemoStore.bulkValue",
    });
    private readonly bulkErrorState = signal<string | null>(null, {
        debugName: "gridDemoStore.bulkError",
    });
    private readonly instrumentHiddenState = signal(false, {
        debugName: "gridDemoStore.instrumentHidden",
    });
    private readonly editableColumnSpecsState = signal<
        readonly GridColumnSpec<Order>[]
    >(GRID_DEMO_EDITABLE_ORDER_COLUMN_SPECS, {
        debugName: "gridDemoStore.editableColumnSpecs",
    });
    private readonly stepDialogState = signal<GridDemoStepDialogState | null>(
        null,
        { debugName: "gridDemoStore.stepDialog" },
    );

    readonly mode = this.modeState.asReadonly();
    readonly editMode = this.editModeState.asReadonly();
    readonly simulateSaveFailure = this.simulateSaveFailureState.asReadonly();
    readonly simulateQueryFailure = this.simulateQueryFailureState.asReadonly();
    readonly editMessage = this.editMessageState.asReadonly();
    readonly bulkColumn = this.bulkColumnState.asReadonly();
    readonly bulkValue = this.bulkValueState.asReadonly();
    readonly bulkError = this.bulkErrorState.asReadonly();
    readonly instrumentHidden = this.instrumentHiddenState.asReadonly();
    readonly symbolHeaderTicker = computed(
        () => isSymbolHeaderTicker(this.editableColumnSpecsState()),
        { debugName: "gridDemoStore.symbolHeaderTicker" },
    );
    readonly editableColumnSpecs = this.editableColumnSpecsState.asReadonly();
    readonly stepDialog = this.stepDialogState.asReadonly();
    private readonly editableColumnSpecsById = computed(
        () =>
            new Map(
                this.editableColumnSpecsState().map((spec) => [spec.id, spec]),
            ),
        { debugName: "gridDemoStore.editableColumnSpecsById" },
    );

    private readonly ordersResource = resource({
        loader: () =>
            firstValueFrom(
                this.orders.listOrders(
                    {},
                    {
                        simulateFailure: untracked(() =>
                            this.simulateQueryFailureState(),
                        ),
                    },
                ),
            ),
        debugName: "gridDemoStore.orders",
    });
    readonly editableRows = computed<Order[]>(
        () => {
            if (this.ordersResource.error()) {
                return [];
            }
            return [...(this.ordersResource.value() ?? [])];
        },
        { debugName: "gridDemoStore.editableRows" },
    );
    readonly ordersLoading = this.ordersResource.isLoading;
    readonly ordersError = computed(
        () => ordersErrorMessage(this.ordersResource.error()),
        { debugName: "gridDemoStore.ordersError" },
    );

    readonly editableGridKey = computed(() => editableGridKey(this.host()), {
        debugName: "gridDemoStore.editableGridKey",
    });
    readonly serverGridKey = computed(() => serverGridKey(this.host()), {
        debugName: "gridDemoStore.serverGridKey",
    });
    private readonly initialEditableColumnSpecs = computed<
        readonly GridColumnSpec<Order>[]
    >(
        () =>
            untracked(() =>
                restoreInitialEditableColumnSpecs(
                    this.widgetStateService,
                    this.editableGridKey(),
                ),
            ),
        { debugName: "gridDemoStore.initialEditableColumnSpecs" },
    );
    readonly editableColumnDefs = computed(
        () => this.resolveEditableColumnDefs(this.initialEditableColumnSpecs()),
        { debugName: "gridDemoStore.editableColumnDefs" },
    );
    readonly editableInitialState = computed(
        () => initialGridState(this.widgetStateService, this.editableGridKey()),
        { debugName: "gridDemoStore.editableInitialState" },
    );
    readonly serverInitialState = computed(
        () => initialGridState(this.widgetStateService, this.serverGridKey()),
        { debugName: "gridDemoStore.serverInitialState" },
    );

    readonly serverQuery = new GridInfiniteQueryController<Order>({
        fetchPage: (query) => this.fetchServerPage(query),
        pageSize: 5,
    });

    readonly editController = new GridEditController<Order>({
        saveChanges: (changes) =>
            this.orders.saveOrders(toOrderUpdates(changes), {
                simulateFailure: this.simulateSaveFailureState(),
            }),
        validate: (change) => {
            const spec = this.editableColumnSpecsById().get(change.colId);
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
            this.editModeState.set(false);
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

    connectHost(host: Signal<WidgetHostInputs>): void {
        this.hostInputs = host;
    }

    registerRowReverter(handler: (rows: readonly Order[]) => void): void {
        this.revertRowsHandler = handler;
    }

    setMode(next: GridDemoMode): void {
        if (this.modeState() === next) {
            return;
        }
        this.editMessageState.set(null);
        this.bulkErrorState.set(null);
        this.editModeState.set(false);
        this.modeState.set(next);
    }

    startEdit(): void {
        if (this.modeState() !== "editable" || this.editModeState()) {
            return;
        }
        this.editMessageState.set(null);
        this.editModeState.set(true);
    }

    cancelEdit(): void {
        if (!this.editModeState()) {
            return;
        }
        const hadChanges = this.editController.dirty();
        this.editController.revert();
        this.editModeState.set(false);
        this.editMessageState.set(hadChanges ? "Changes discarded." : null);
    }

    sendEdit(): void {
        if (!this.editModeState()) {
            return;
        }
        this.editController.save();
    }

    setSimulateSaveFailure(value: boolean): void {
        this.simulateSaveFailureState.set(value);
    }

    setSimulateQueryFailure(value: boolean): void {
        this.simulateQueryFailureState.set(value);
        if (!value) {
            return;
        }
        if (this.modeState() === "server") {
            this.serverQuery.refresh();
            return;
        }
        if (this.modeState() === "editable") {
            this.ordersResource.reload();
        }
    }

    setBulkValue(value: string): void {
        this.bulkValueState.set(value);
    }

    selectBulkColumn(value: unknown): void {
        if (value === "status" || value === "quantity") {
            this.bulkColumnState.set(value);
            this.bulkValueState.set(defaultBulkColumnValue(value));
            this.bulkErrorState.set(null);
        }
    }

    clearEditMessage(): void {
        this.editMessageState.set(null);
    }

    reportBulkError(message: string): void {
        this.bulkErrorState.set(message);
    }

    prepareBulkEdit(): GridDemoBulkEditPlan | null {
        const result = resolveGridDemoBulkEditPlan(
            this.bulkColumnState(),
            this.bulkValueState(),
        );
        this.bulkErrorState.set(result.error);
        return result.plan;
    }

    recordEdit(record: GridEditRecord<Order>): void {
        this.editController.recordEdit(record);
    }

    recordBulkEdit(records: readonly GridEditBulkRecord<Order>[]): void {
        this.editController.recordBulkEdit(records);
    }

    resolveEditableColumnDefs(specs: readonly GridColumnSpec<Order>[]) {
        return resolveGridDemoEditableColumnDefs(specs, () =>
            this.editModeState(),
        );
    }

    restoreEditableColumns(instrumentHidden: boolean): void {
        this.editableColumnSpecsState.set(this.initialEditableColumnSpecs());
        this.instrumentHiddenState.set(instrumentHidden);
    }

    toggleSymbolHeaderSpecs(): readonly GridColumnSpec<Order>[] {
        const next = !this.symbolHeaderTicker();
        const specs = toggleSymbolHeaderSpecs(
            this.editableColumnSpecsState(),
            next,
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

    openOrderStepDialog(kind: GridDemoStepDialogKind, order: Order): void {
        if (
            this.modeState() !== "editable" ||
            this.editModeState() ||
            this.stepDialogState()
        ) {
            return;
        }
        this.stepDialogState.set({ kind, order: { ...order } });
    }

    closeOrderStepDialog(): void {
        this.stepDialogState.set(null);
    }

    completeOrderStepDialog(message: string): void {
        this.stepDialogState.set(null);
        this.editMessageState.set(message);
        this.ordersResource.reload();
        this.serverQuery.refresh();
    }

    openOrderDialog(order: Order): void {
        const result = this.hostCommands.execute({
            type: HostCommandType.WidgetDialogOpen,
            widgetType: "chart-demo",
            title: `Order ${order.reference}`,
            context: {
                orderId: order.id,
                reference: order.reference,
                instrumentId: order.instrumentId,
                symbol: order.instrumentSymbol,
            },
            size: { width: 760, height: 560 },
        });
        if (!result.ok) {
            this.host().onAction({ type: "notify", message: result.reason });
        }
    }

    private get host(): Signal<WidgetHostInputs> {
        if (!this.hostInputs) {
            throw new Error(
                "GridDemoStore.connectHost() must be called before reading widget placement state.",
            );
        }
        return this.hostInputs;
    }

    private notifySaveError(message: string): void {
        this.editMessageState.set(null);
        const result = this.hostCommands.execute({
            type: HostCommandType.NotificationShow,
            notification: {
                title: "Grid save failed",
                message,
                variant: "danger",
                surface: "both",
            },
        });
        if (!result.ok) {
            this.host().onAction({ type: "notify", message });
        }
    }

    private fetchServerPage(query: GridQuery): Observable<GridPage<Order>> {
        try {
            const orderQuery = toOrderPageQuery(query);
            return this.orders.listOrdersPage(orderQuery, {
                simulateFailure: untracked(() =>
                    this.simulateQueryFailureState(),
                ),
            });
        } catch (error: unknown) {
            return throwError(() => error);
        }
    }
}
