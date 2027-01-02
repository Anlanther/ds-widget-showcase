import type {
    GridApi,
    GridReadyEvent,
    StateUpdatedEvent,
} from "ag-grid-community";
import type { WidgetStateService } from "@shared-state/shared-state";
import {
    GridStateController,
    refreshGridForDensity,
} from "@widget-kit/grid";

/**
 * Imperative grid API and view-state binding shared by the demo example grids.
 */
export class GridDemoSimpleSession<TData> {
    private gridApi: GridApi<TData> | undefined;
    private stateController: GridStateController<TData> | undefined;

    constructor(
        private readonly gridKey: () => string,
        private readonly widgetStateService: WidgetStateService,
    ) {}

    onGridReady(event: GridReadyEvent<TData>): void {
        this.stateController?.dispose();
        this.gridApi = event.api;
        this.stateController = new GridStateController<TData>({
            api: event.api,
            key: this.gridKey(),
            widgetStateService: this.widgetStateService,
        });
    }

    onStateUpdated(event: StateUpdatedEvent<TData>): void {
        this.stateController?.onStateUpdated(event);
    }

    refreshForDensity(): void {
        if (this.gridApi && !this.gridApi.isDestroyed()) {
            refreshGridForDensity(this.gridApi);
        }
    }

    dispose(): void {
        this.stateController?.dispose();
        this.stateController = undefined;
        this.gridApi = undefined;
    }
}
