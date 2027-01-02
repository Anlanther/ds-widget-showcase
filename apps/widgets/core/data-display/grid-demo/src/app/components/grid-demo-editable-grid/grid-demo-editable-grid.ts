import { Component, inject, input } from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type { CellClickedEvent } from "ag-grid-community";
import { DsBanner, DsButton } from "@design-system/ui";
import { DsCheckbox, DsInput, DsSelect } from "@design-system/forms";
import type { Order } from "@core-demo-service/core-demo-service";
import {
    DS_GRID_PAGINATION_PAGE_SIZES,
    DS_GRID_PAGINATION_PANELS,
    dsGridLocaleText,
    dsGridTheme,
    formatGridPaginationNumber,
    type GridActionContext,
} from "@widget-kit/grid";
import { GRID_DEMO_BULK_COLUMN_OPTIONS } from "../../constants/grid-demo.constants";
import {
    GRID_DEMO_CLIENT_MODULES,
    GRID_DEMO_DEFAULT_COL_DEF,
    GRID_DEMO_GET_ROW_ID,
    GRID_DEMO_OVERLAY_SELECTOR,
} from "../../constants/grid-demo.grid.constants";
import { GridDemoGridSession } from "../../state/grid-demo-grid-session";
import { GridDemoStore } from "../../state/grid-demo.store";
import { isGridDemoActionColumn } from "../../utils/grid-demo-actions.utils";
import { GridDemoOrderConfigureDialog } from "../grid-demo-order-configure-dialog/grid-demo-order-configure-dialog";
import { GridDemoOrderQuickEditDialog } from "../grid-demo-order-quick-edit-dialog/grid-demo-order-quick-edit-dialog";
import { GridDemoOrderRoutingDialog } from "../grid-demo-order-routing-dialog/grid-demo-order-routing-dialog";

@Component({
    selector: "app-grid-demo-editable-grid",
    imports: [
        AgGridAngular,
        DsBanner,
        DsButton,
        DsCheckbox,
        DsInput,
        DsSelect,
        GridDemoOrderQuickEditDialog,
        GridDemoOrderConfigureDialog,
        GridDemoOrderRoutingDialog,
    ],
    templateUrl: "./grid-demo-editable-grid.html",
    styleUrl: "./grid-demo-editable-grid.scss",
})
export class GridDemoEditableGrid {
    readonly gridContext = input.required<GridActionContext<Order>>();

    protected readonly store = inject(GridDemoStore);
    protected readonly grid = inject(GridDemoGridSession);
    protected readonly editableGridModules = GRID_DEMO_CLIENT_MODULES;
    protected readonly gridTheme = dsGridTheme;
    protected readonly paginationPageSizes = [...DS_GRID_PAGINATION_PAGE_SIZES];
    protected readonly paginationPanels = [...DS_GRID_PAGINATION_PANELS];
    protected readonly paginationNumberFormatter = formatGridPaginationNumber;
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly bulkColumnOptions = GRID_DEMO_BULK_COLUMN_OPTIONS;
    protected readonly defaultColDef = GRID_DEMO_DEFAULT_COL_DEF;
    protected readonly getRowId = GRID_DEMO_GET_ROW_ID;
    protected readonly overlayComponentSelector = GRID_DEMO_OVERLAY_SELECTOR;

    protected onCellClicked(event: CellClickedEvent<Order>): void {
        if (this.store.editMode()) {
            return;
        }
        if (isGridDemoActionColumn(event.column?.getColId())) {
            return;
        }
        const order = event.data;
        if (!order) {
            return;
        }
        this.store.openOrderDialog(order);
    }
}
