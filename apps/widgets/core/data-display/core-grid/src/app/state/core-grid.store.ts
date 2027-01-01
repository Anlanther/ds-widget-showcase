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
import { CoreDemoService, type Order } from "@core-demo-service/core-demo-service";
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
import { CORE_GRID_ORDER_COLUMN_SPECS } from "../constants/core-grid.constants";
import type {
    CoreGridBulkColumn,
    CoreGridBulkEditPlan,
    CoreGridMode,
} from "../models/core-grid.model";
import {
    defaultBulkColumnValue,
    resolveCoreGridBulkEditPlan,
} from "./core-grid-bulk-edit";
import {
    isSymbolHeaderTicker,
    resolveCoreGridEditableColumnDefs,
    toggleSymbolHeaderSpecs,
} from "./core-grid-columns";
import {
    editableGridKey,
    initialEditableColumnSpecs as restoreInitialEditableColumnSpecs,
    initialGridState,
    ordersErrorMessage,
    serverGridKey,
} from "./core-grid-state";
import { toOrderPageQuery } from "./order-query.mapper";
import { toOrderUpdates } from "./order-edit.mapper";

@Injectable()
export class CoreGridStore {
    private readonly orders = inject(CoreDemoService);
    private readonly widgetStateService = inject(WidgetStateService);
    private readonly hostCommands = inject(HostCommandService);
    private readonly destroyRef = inject(DestroyRef);

    private hostInputs: Signal<WidgetHostInputs> | undefined;
    private revertRowsHandler: ((rows: readonly Order[]) => void) | undefined;

    private readonly modeState = signal<CoreGridMode>("editable", {
        debugName: "coreGridStore.mode",
    });
    private readonly editModeState = signal(false, {
        debugName: "coreGridStore.editMode",
    });
    private readonly simulateSaveFailureState = signal(false, {
        debugName: "coreGridStore.simulateSaveFailure",
    });
    private readonly simulateQueryFailureState = signal(false, {
        debugName: "coreGridStore.simulateQueryFailure",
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
    private readonly instrumentHiddenState = signal(false, {
        debugName: "coreGridStore.instrumentHidden",
    });
    private readonly editableColumnSpecsState = signal<
        readonly GridColumnSpec<Order>[]
    >(CORE_GRID_ORDER_COLUMN_SPECS, {
        debugName: "coreGridStore.editableColumnSpecs",
    });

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
        { debugName: "coreGridStore.symbolHeaderTicker" },
    );
    readonly editableColumnSpecs = this.editableColumnSpecsState.asReadonly();
    private readonly editableColumnSpecsById = computed(
        () =>
            new Map(
                this.editableColumnSpecsState().map((spec) => [spec.id, spec]),
            ),
        { debugName: "coreGridStore.editableColumnSpecsById" },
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
        debugName: "coreGridStore.orders",
    });
    readonly editableRows = computed<Order[]>(
        () => {
            if (this.ordersResource.error()) {
                return [];
            }
            return [...(this.ordersResource.value() ?? [])];
        },
        { debugName: "coreGridStore.editableRows" },
    );
    readonly ordersLoading = this.ordersResource.isLoading;
    readonly ordersError = computed(
        () => ordersErrorMessage(this.ordersResource.error()),
        { debugName: "coreGridStore.ordersError" },
    );

    readonly editableGridKey = computed(() => editableGridKey(this.host()), {
        debugName: "coreGridStore.editableGridKey",
    });
    readonly serverGridKey = computed(() => serverGridKey(this.host()), {
        debugName: "coreGridStore.serverGridKey",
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
        { debugName: "coreGridStore.initialEditableColumnSpecs" },
    );
    readonly editableColumnDefs = computed(
        () => this.resolveEditableColumnDefs(this.initialEditableColumnSpecs()),
        { debugName: "coreGridStore.editableColumnDefs" },
    );
    readonly editableInitialState = computed(
        () => initialGridState(this.widgetStateService, this.editableGridKey()),
        { debugName: "coreGridStore.editableInitialState" },
    );
    readonly serverInitialState = computed(
        () => initialGridState(this.widgetStateService, this.serverGridKey()),
        { debugName: "coreGridStore.serverInitialState" },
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

    setMode(next: CoreGridMode): void {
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
        this.ordersResource.reload();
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

    prepareBulkEdit(): CoreGridBulkEditPlan | null {
        const result = resolveCoreGridBulkEditPlan(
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
        return resolveCoreGridEditableColumnDefs(specs, () =>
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

    openOrderDialog(order: Order): void {
        const result = this.hostCommands.execute({
            type: HostCommandType.WidgetDialogOpen,
            widgetType: "core-chart",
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
                "CoreGridStore.connectHost() must be called before reading widget placement state.",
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
