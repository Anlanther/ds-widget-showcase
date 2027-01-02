import {
    Component,
    DestroyRef,
    effect,
    inject,
    input,
    output,
} from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type {
    CellValueChangedEvent,
    GridReadyEvent,
    StateUpdatedEvent,
} from "ag-grid-community";
import { DsButton, DsDesignSystemService, DsEmptyState } from "@design-system/ui";
import { DsButtonToggleGroup } from "@design-system/forms";
import { DsInput } from "@design-system/forms";
import type { InventoryAlbum } from "@core-demo-service/core-demo-service";
import { WidgetStateService } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import {
    DS_GRID_PAGINATION_PAGE_SIZES,
    DS_GRID_PAGINATION_PANELS,
    dsGridLocaleText,
    formatGridPaginationNumber,
    type GridActionContext,
    type GridCellActionEvent,
} from "@widget-kit/grid";
import {
    GRID_DEMO_INVENTORY_COLUMN_DEFS,
    GRID_DEMO_INVENTORY_DEFAULT_COL_DEF,
    GRID_DEMO_INVENTORY_DETAIL_RENDERER,
    GRID_DEMO_INVENTORY_GET_ROW_ID,
    GRID_DEMO_INVENTORY_GRID_THEME,
    GRID_DEMO_INVENTORY_MODULES,
    GRID_DEMO_INVENTORY_STATUS_FILTER_OPTIONS,
} from "../../constants/grid-demo-inventory.constants";
import { createGridDemoOverlaySelector } from "../../constants/grid-demo.shared.constants";
import type { GridDemoCellActionMessage } from "../../models/grid-demo.model";
import { GridDemoInventoryStore } from "../../state/grid-demo-inventory.store";
import { GridDemoSimpleSession } from "../../state/grid-demo-simple-session";

@Component({
    selector: "app-grid-demo-inventory-grid",
    imports: [
        AgGridAngular,
        DsButton,
        DsButtonToggleGroup,
        DsEmptyState,
        DsInput,
    ],
    providers: [GridDemoInventoryStore],
    templateUrl: "./grid-demo-inventory-grid.html",
    styleUrl: "./grid-demo-inventory-grid.scss",
})
export class GridDemoInventoryGrid {
    readonly host = input.required<WidgetHostInputs>();
    readonly simulateFailure = input(false);
    readonly gridAction = output<GridDemoCellActionMessage>();

    protected readonly store = inject(GridDemoInventoryStore);
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly widgetState = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly session = new GridDemoSimpleSession<InventoryAlbum>(
        () => this.store.gridKey(),
        this.widgetState,
    );

    protected readonly gridTheme = GRID_DEMO_INVENTORY_GRID_THEME;
    protected readonly modules = [...GRID_DEMO_INVENTORY_MODULES];
    protected readonly columnDefs = GRID_DEMO_INVENTORY_COLUMN_DEFS;
    protected readonly defaultColDef = GRID_DEMO_INVENTORY_DEFAULT_COL_DEF;
    protected readonly getRowId = GRID_DEMO_INVENTORY_GET_ROW_ID;
    protected readonly detailRenderer = GRID_DEMO_INVENTORY_DETAIL_RENDERER;
    protected readonly statusOptions = [
        ...GRID_DEMO_INVENTORY_STATUS_FILTER_OPTIONS,
    ];
    protected readonly paginationPageSizes = [
        ...DS_GRID_PAGINATION_PAGE_SIZES,
    ];
    protected readonly paginationPanels = [...DS_GRID_PAGINATION_PANELS];
    protected readonly paginationNumberFormatter = formatGridPaginationNumber;
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly overlayComponentSelector =
        createGridDemoOverlaySelector<InventoryAlbum>();
    protected readonly gridContext: GridActionContext<InventoryAlbum> = {
        onCellAction: (event) => this.onCellAction(event),
        getRowId: (data) => data.id,
    };

    constructor() {
        this.store.connectHost(this.host);
        this.destroyRef.onDestroy(() => this.session.dispose());
        effect(
            () => {
                const density = this.designSystem.density();
                void density;
                this.session.refreshForDensity();
            },
            { debugName: "gridDemoInventoryGrid.densitySync" },
        );
        effect(
            () => {
                this.store.setSimulateFailure(this.simulateFailure());
            },
            { debugName: "gridDemoInventoryGrid.simulateFailureSync" },
        );
    }

    protected onGridReady(event: GridReadyEvent<InventoryAlbum>): void {
        this.session.onGridReady(event);
    }

    protected onStateUpdated(event: StateUpdatedEvent<InventoryAlbum>): void {
        this.session.onStateUpdated(event);
    }

    protected onStatusFilterChange(value: unknown): void {
        this.store.setStatusFilter(value);
    }

    protected onCellValueChanged(event: CellValueChangedEvent<InventoryAlbum>): void {
        const data = event.data;
        if (!data || Object.is(event.oldValue, event.newValue)) {
            return;
        }
        const colId = event.column?.getColId() ?? event.colDef.colId ?? "";
        if (colId === "incoming") {
            this.store.updateIncoming(data.id, event.newValue);
        }
    }

    private onCellAction(event: GridCellActionEvent<InventoryAlbum>): void {
        const reference = this.store.handleCellAction(event);
        this.gridAction.emit({ actionId: event.actionId, reference });
    }
}
