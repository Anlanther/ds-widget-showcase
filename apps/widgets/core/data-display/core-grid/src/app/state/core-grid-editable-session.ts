import type {
    CellValueChangedEvent,
    GridApi,
    GridReadyEvent,
    StateUpdatedEvent,
} from "ag-grid-community";
import type { Order } from "@core-demo-service/core-demo-service";
import type { WidgetStateService } from "@shared-state/shared-state";
import {
    GridStateController,
    applyGridColumnDefinitions,
    applyGridColumnViewChanges,
    refreshGridForDensity,
    type GridEditBulkRecord,
} from "@widget-kit/grid";

import type { CoreGridStore } from "./core-grid.store";

export class CoreGridEditableSession {
    private gridApi: GridApi<Order> | undefined;
    private stateController: GridStateController<Order> | undefined;
    private suppressEditEvents = false;

    constructor(
        private readonly store: CoreGridStore,
        private readonly widgetStateService: WidgetStateService,
    ) {}

    dispose(): void {
        this.stateController?.dispose();
        this.stateController = undefined;
        this.gridApi = undefined;
    }

    refreshForDensity(): void {
        if (this.gridApi) {
            refreshGridForDensity(this.gridApi);
        }
    }

    refreshEditMode(): void {
        const api = this.gridApi;
        if (!api) {
            return;
        }
        api.refreshCells({ force: true });
        api.refreshHeader();
    }

    onGridReady(event: GridReadyEvent<Order>): void {
        this.gridApi = event.api;
        this.store.restoreEditableColumns(
            event.api.getColumn("instrumentName")?.isVisible() === false,
        );
        this.stateController = new GridStateController<Order>({
            api: event.api,
            key: this.store.editableGridKey(),
            widgetStateService: this.widgetStateService,
            getColumnDefinitions: () => this.store.editableColumnSpecs(),
        });
    }

    onStateUpdated(event: StateUpdatedEvent<Order>): void {
        this.stateController?.onStateUpdated(event);
    }

    onCellValueChanged(event: CellValueChangedEvent<Order>): void {
        if (this.suppressEditEvents) {
            return;
        }
        const data = event.data;
        if (!data || Object.is(event.oldValue, event.newValue)) {
            return;
        }
        const colId = event.column?.getColId() ?? event.colDef.colId ?? "";
        if (!colId || colId === "actions") {
            return;
        }
        const field = event.colDef.field ?? colId;
        this.store.clearEditMessage();
        this.store.recordEdit({
            rowId: data.id,
            colId,
            field,
            oldValue: event.oldValue as unknown,
            newValue: event.newValue as unknown,
            data,
        });
    }

    applyBulkEdit(): void {
        const api = this.gridApi;
        if (!api) {
            return;
        }
        const plan = this.store.prepareBulkEdit();
        if (!plan) {
            return;
        }
        const updates: Order[] = [];
        const records: GridEditBulkRecord<Order>[] = [];
        api.forEachNode((node) => {
            const data = node.data;
            if (!data) {
                return;
            }
            const current = (data as unknown as Record<string, unknown>)[
                plan.field
            ];
            if (Object.is(current, plan.value)) {
                return;
            }
            updates.push({ ...data, [plan.field]: plan.value } as Order);
            records.push({
                rowId: data.id,
                colId: plan.columnId,
                field: plan.field,
                data,
                newValue: plan.value,
            });
        });
        if (updates.length === 0) {
            this.store.reportBulkError("No loaded rows need updating.");
            return;
        }
        this.store.clearEditMessage();
        this.suppressEditEvents = true;
        try {
            api.applyTransaction({ update: updates });
        } finally {
            this.suppressEditEvents = false;
        }
        this.store.recordBulkEdit(records);
    }

    toggleColumnDefinition(): void {
        const api = this.gridApi;
        if (!api) {
            return;
        }
        const specs = this.store.toggleSymbolHeaderSpecs();
        applyGridColumnDefinitions(
            api,
            this.store.resolveEditableColumnDefs(specs),
        );
        this.stateController?.flush(api.getState());
    }

    toggleColumnVisibility(): void {
        const api = this.gridApi;
        if (!api) {
            return;
        }
        const hidden = this.store.toggleInstrumentHidden();
        applyGridColumnViewChanges(api, [
            { colId: "instrumentName", hide: hidden },
        ]);
        this.stateController?.flush(api.getState());
    }

    revertRows(rows: readonly Order[]): void {
        const api = this.gridApi;
        if (!api || rows.length === 0) {
            return;
        }
        this.suppressEditEvents = true;
        try {
            api.applyTransaction({
                update: rows.map((row) => ({ ...row })),
            });
        } finally {
            this.suppressEditEvents = false;
        }
    }
}
