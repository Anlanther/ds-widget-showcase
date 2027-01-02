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
    GRID_DEMO_DEFAULT_COL_DEF,
    GRID_DEMO_GET_ROW_ID,
    GRID_DEMO_OVERLAY_SELECTOR,
    GRID_DEMO_SERVER_COLUMN_DEFS,
    GRID_DEMO_SERVER_MODULES,
} from "../../constants/grid-demo.grid.constants";
import { GridDemoGridSession } from "../../state/grid-demo-grid-session";
import { GridDemoStore } from "../../state/grid-demo.store";

@Component({
    selector: "app-grid-demo-server-grid",
    imports: [AgGridAngular, DsBanner, DsBannerAction, DsButton, DsPaginator],
    templateUrl: "./grid-demo-server-grid.html",
    styleUrl: "./grid-demo-server-grid.scss",
})
export class GridDemoServerGrid {
    readonly gridContext = input.required<GridActionContext<Order>>();

    protected readonly store = inject(GridDemoStore);
    protected readonly grid = inject(GridDemoGridSession);
    protected readonly serverGridModules = GRID_DEMO_SERVER_MODULES;
    protected readonly serverColumnDefs = GRID_DEMO_SERVER_COLUMN_DEFS;
    protected readonly gridTheme = dsGridTheme;
    protected readonly paginationPageSizes = [...DS_GRID_PAGINATION_PAGE_SIZES];
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly defaultColDef = GRID_DEMO_DEFAULT_COL_DEF;
    protected readonly getRowId = GRID_DEMO_GET_ROW_ID;
    protected readonly overlayComponentSelector = GRID_DEMO_OVERLAY_SELECTOR;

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
