import { DestroyRef, Injectable, inject } from "@angular/core";
import type {
    CellValueChangedEvent,
    GridApi,
    GridReadyEvent,
    StateUpdatedEvent,
} from "ag-grid-community";
import type { Order } from "@order-service/order-service";
import { WidgetStateService } from "@shared-state/shared-state";
import {
    GridStateController,
    applyGridColumnDefinitions,
    applyGridColumnViewChanges,
    refreshGridForDensity,
    type GridEditBulkRecord,
} from "@widget-kit/grid";

import type { CoreGridMode } from "../models/core-grid.model";
import { CoreGridStore } from "./core-grid.store";

@Injectable()
export class CoreGridGridSession {
    private readonly store = inject(CoreGridStore);
    private readonly widgetStateService = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);

    private editableGridApi: GridApi<Order> | undefined;
    private serverGridApi: GridApi<Order> | undefined;
    private editableStateController: GridStateController<Order> | undefined;
    private serverStateController: GridStateController<Order> | undefined;
    private suppressEditEvents = false;

    constructor() {
        this.store.registerRowReverter((rows) => this.revertRows(rows));
        this.destroyRef.onDestroy(() => {
            this.editableStateController?.dispose();
            this.serverStateController?.dispose();
        });
    }

    setMode(next: CoreGridMode): void {
        if (this.store.mode() === next) {
            return;
        }
        if (this.store.mode() === "editable") {
            if (this.store.editController.dirty()) {
                this.store.editController.revert();
            }
            this.editableStateController?.dispose();
            this.editableStateController = undefined;
            this.editableGridApi = undefined;
        } else {
            this.serverStateController?.dispose();
            this.serverStateController = undefined;
            this.store.serverQuery.detach();
            this.serverGridApi = undefined;
        }
        this.store.setMode(next);
    }

    refreshForDensity(): void {
        if (this.editableGridApi) {
            refreshGridForDensity(this.editableGridApi);
        }
        if (this.serverGridApi) {
            refreshGridForDensity(this.serverGridApi);
        }
    }

    refreshEditMode(): void {
        const api = this.editableGridApi;
        if (!api) {
            return;
        }
        api.refreshCells({ force: true });
        api.refreshHeader();
    }

    onEditableGridReady(event: GridReadyEvent<Order>): void {
        this.editableGridApi = event.api;
        this.store.restoreEditableColumns(
            event.api.getColumn("instrumentName")?.isVisible() === false,
        );
        this.editableStateController = new GridStateController<Order>({
            api: event.api,
            key: this.store.editableGridKey(),
            widgetStateService: this.widgetStateService,
            getColumnDefinitions: () => this.store.editableColumnSpecs(),
        });
    }

    onEditableStateUpdated(event: StateUpdatedEvent<Order>): void {
        this.editableStateController?.onStateUpdated(event);
    }

    onEditableCellValueChanged(event: CellValueChangedEvent<Order>): void {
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
        const api = this.editableGridApi;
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
        const api = this.editableGridApi;
        if (!api) {
            return;
        }
        const specs = this.store.toggleSymbolHeaderSpecs();
        applyGridColumnDefinitions(
            api,
            this.store.resolveEditableColumnDefs(specs),
        );
        this.editableStateController?.flush(api.getState());
    }

    toggleColumnVisibility(): void {
        const api = this.editableGridApi;
        if (!api) {
            return;
        }
        const hidden = this.store.toggleInstrumentHidden();
        applyGridColumnViewChanges(api, [
            { colId: "instrumentName", hide: hidden },
        ]);
        this.editableStateController?.flush(api.getState());
    }

    onServerGridReady(event: GridReadyEvent<Order>): void {
        this.serverGridApi = event.api;
        this.store.serverQuery.attach(event.api);
        this.serverStateController = new GridStateController<Order>({
            api: event.api,
            key: this.store.serverGridKey(),
            widgetStateService: this.widgetStateService,
        });
    }

    onServerStateUpdated(event: StateUpdatedEvent<Order>): void {
        this.serverStateController?.onStateUpdated(event);
    }

    private revertRows(rows: readonly Order[]): void {
        const api = this.editableGridApi;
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
