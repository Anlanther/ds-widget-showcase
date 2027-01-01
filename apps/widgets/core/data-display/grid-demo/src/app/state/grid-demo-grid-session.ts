import { DestroyRef, Injectable, inject } from "@angular/core";
import type {
    CellValueChangedEvent,
    GridReadyEvent,
    StateUpdatedEvent,
} from "ag-grid-community";
import type { Order } from "@core-demo-service/core-demo-service";
import { WidgetStateService } from "@shared-state/shared-state";

import type { GridDemoMode } from "../models/grid-demo.model";
import { GridDemoEditableSession } from "./grid-demo-editable-session";
import { GridDemoServerSession } from "./grid-demo-server-session";
import { GridDemoStore } from "./grid-demo.store";

@Injectable()
export class GridDemoGridSession {
    private readonly store = inject(GridDemoStore);
    private readonly widgetStateService = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly editableSession = new GridDemoEditableSession(
        this.store,
        this.widgetStateService,
    );
    private readonly serverSession = new GridDemoServerSession(
        this.store,
        this.widgetStateService,
    );

    constructor() {
        this.store.registerRowReverter((rows) =>
            this.editableSession.revertRows(rows),
        );
        this.destroyRef.onDestroy(() => {
            this.editableSession.dispose();
            this.serverSession.dispose();
        });
    }

    setMode(next: GridDemoMode): void {
        if (this.store.mode() === next) {
            return;
        }
        if (this.store.mode() === "editable") {
            if (this.store.editController.dirty()) {
                this.store.editController.revert();
            }
            this.editableSession.dispose();
        } else {
            this.serverSession.dispose();
        }
        this.store.setMode(next);
    }

    refreshForDensity(): void {
        this.editableSession.refreshForDensity();
        this.serverSession.refreshForDensity();
    }

    refreshEditMode(): void {
        this.editableSession.refreshEditMode();
    }

    onEditableGridReady(event: GridReadyEvent<Order>): void {
        this.editableSession.onGridReady(event);
    }

    onEditableStateUpdated(event: StateUpdatedEvent<Order>): void {
        this.editableSession.onStateUpdated(event);
    }

    onEditableCellValueChanged(event: CellValueChangedEvent<Order>): void {
        this.editableSession.onCellValueChanged(event);
    }

    applyBulkEdit(): void {
        this.editableSession.applyBulkEdit();
    }

    toggleColumnDefinition(): void {
        this.editableSession.toggleColumnDefinition();
    }

    toggleColumnVisibility(): void {
        this.editableSession.toggleColumnVisibility();
    }

    onServerGridReady(event: GridReadyEvent<Order>): void {
        this.serverSession.onGridReady(event);
    }

    onServerStateUpdated(event: StateUpdatedEvent<Order>): void {
        this.serverSession.onStateUpdated(event);
    }
}
