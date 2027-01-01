import { Component, inject, input } from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type { CellClickedEvent } from "ag-grid-community";
import { DsBanner, DsBannerAction, DsButton } from "@design-system/ui";
import { DsPaginator, type DsPageEvent } from "@design-system/data";
import type { Order } from "@core-demo-service/core-demo-service";
import {
    DS_GRID_PAGINATION_PAGE_SIZES,
    dsGridLocaleText,
    dsGridTheme,
    type GridActionContext,
} from "@widget-kit/grid";
import {
    CORE_GRID_DEFAULT_COL_DEF,
    CORE_GRID_GET_ROW_ID,
    CORE_GRID_OVERLAY_SELECTOR,
    CORE_GRID_SERVER_COLUMN_DEFS,
    CORE_GRID_SERVER_MODULES,
} from "../../constants/core-grid.grid.constants";
import { CoreGridGridSession } from "../../state/core-grid-grid-session";
import { CoreGridStore } from "../../state/core-grid.store";

@Component({
    selector: "app-core-grid-server-grid",
    imports: [AgGridAngular, DsBanner, DsBannerAction, DsButton, DsPaginator],
    templateUrl: "./core-grid-server-grid.html",
    styleUrl: "./core-grid-server-grid.scss",
})
export class CoreGridServerGrid {
    readonly gridContext = input.required<GridActionContext<Order>>();

    protected readonly store = inject(CoreGridStore);
    protected readonly grid = inject(CoreGridGridSession);
    protected readonly serverGridModules = CORE_GRID_SERVER_MODULES;
    protected readonly serverColumnDefs = CORE_GRID_SERVER_COLUMN_DEFS;
    protected readonly gridTheme = dsGridTheme;
    protected readonly paginationPageSizes = [...DS_GRID_PAGINATION_PAGE_SIZES];
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly defaultColDef = CORE_GRID_DEFAULT_COL_DEF;
    protected readonly getRowId = CORE_GRID_GET_ROW_ID;
    protected readonly overlayComponentSelector = CORE_GRID_OVERLAY_SELECTOR;

    protected onServerPage(event: DsPageEvent): void {
        this.store.setServerPage(event.pageIndex, event.pageSize);
    }

    protected onCellClicked(event: CellClickedEvent<Order>): void {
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
