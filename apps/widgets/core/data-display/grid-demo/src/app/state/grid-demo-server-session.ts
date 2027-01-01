import type {
    GridApi,
    GridReadyEvent,
    StateUpdatedEvent,
} from "ag-grid-community";
import type { Order } from "@core-demo-service/core-demo-service";
import type { WidgetStateService } from "@shared-state/shared-state";
import {
    GridStateController,
    refreshGridForDensity,
} from "@widget-kit/grid";

import type { GridDemoStore } from "./grid-demo.store";

export class GridDemoServerSession {
    private gridApi: GridApi<Order> | undefined;
    private stateController: GridStateController<Order> | undefined;

    constructor(
        private readonly store: GridDemoStore,
        private readonly widgetStateService: WidgetStateService,
    ) {}

    dispose(): void {
        this.stateController?.dispose();
        this.stateController = undefined;
        this.store.serverQuery.detach();
        this.gridApi = undefined;
    }

    refreshForDensity(): void {
        if (this.gridApi) {
            refreshGridForDensity(this.gridApi);
        }
    }

    onGridReady(event: GridReadyEvent<Order>): void {
        this.gridApi = event.api;
        this.store.serverQuery.attach(event.api);
        this.stateController = new GridStateController<Order>({
            api: event.api,
            key: this.store.serverGridKey(),
            widgetStateService: this.widgetStateService,
        });
    }

    onStateUpdated(event: StateUpdatedEvent<Order>): void {
        this.stateController?.onStateUpdated(event);
    }
}
