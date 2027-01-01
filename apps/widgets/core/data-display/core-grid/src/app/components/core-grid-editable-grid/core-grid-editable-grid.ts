import { Component, inject, input } from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type { CellClickedEvent } from "ag-grid-community";
import { DsBanner, DsBannerAction, DsButton } from "@design-system/ui";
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
import { CORE_GRID_BULK_COLUMN_OPTIONS } from "../../constants/core-grid.constants";
import {
    CORE_GRID_CLIENT_MODULES,
    CORE_GRID_DEFAULT_COL_DEF,
    CORE_GRID_GET_ROW_ID,
    CORE_GRID_OVERLAY_SELECTOR,
} from "../../constants/core-grid.grid.constants";
import { CoreGridGridSession } from "../../state/core-grid-grid-session";
import { CoreGridStore } from "../../state/core-grid.store";

@Component({
    selector: "app-core-grid-editable-grid",
    imports: [
        AgGridAngular,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsCheckbox,
        DsInput,
        DsSelect,
    ],
    templateUrl: "./core-grid-editable-grid.html",
    styleUrl: "./core-grid-editable-grid.scss",
})
export class CoreGridEditableGrid {
    readonly gridContext = input.required<GridActionContext<Order>>();

    protected readonly store = inject(CoreGridStore);
    protected readonly grid = inject(CoreGridGridSession);
    protected readonly editableGridModules = CORE_GRID_CLIENT_MODULES;
    protected readonly gridTheme = dsGridTheme;
    protected readonly paginationPageSizes = [...DS_GRID_PAGINATION_PAGE_SIZES];
    protected readonly paginationPanels = [...DS_GRID_PAGINATION_PANELS];
    protected readonly paginationNumberFormatter = formatGridPaginationNumber;
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly bulkColumnOptions = CORE_GRID_BULK_COLUMN_OPTIONS;
    protected readonly defaultColDef = CORE_GRID_DEFAULT_COL_DEF;
    protected readonly getRowId = CORE_GRID_GET_ROW_ID;
    protected readonly overlayComponentSelector = CORE_GRID_OVERLAY_SELECTOR;

    protected onCellClicked(event: CellClickedEvent<Order>): void {
        if (this.store.editMode()) {
            return;
        }
        if (event.column?.getColId() === "actions") {
            return;
        }
        const order = event.data;
        if (!order) {
            return;
        }
        this.store.openOrderDialog(order);
    }
}
