import { Component, signal } from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type { ICellRendererAngularComp } from "ag-grid-angular";
import type { ColDef, ICellRendererParams, Module } from "ag-grid-community";
import {
    CellApiModule,
    CellStyleModule,
    ClientSideRowModelModule,
    ColumnApiModule,
    NumberFilterModule,
    RenderApiModule,
    RowApiModule,
    TextFilterModule,
} from "ag-grid-community";
import type { InventoryAlbum, InventoryVariant } from "@core-demo-service/core-demo-service";
import { dsGridTheme } from "@widget-kit/grid";

const DETAIL_MODULES: readonly Module[] = [
    ClientSideRowModelModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    TextFilterModule,
    NumberFilterModule,
    RenderApiModule,
];

const DETAIL_COLUMN_DEFS: readonly ColDef<InventoryVariant>[] = [
    { field: "title", headerName: "Title", flex: 1.5 },
    { field: "available", headerName: "Available", width: 120 },
    { field: "format", headerName: "Format", flex: 2 },
    { field: "label", headerName: "Label", flex: 1 },
    { field: "country", headerName: "Country", flex: 0.66 },
    { field: "cat", headerName: "Cat#", flex: 0.66, type: "rightAligned" },
    { field: "year", headerName: "Year", width: 80, type: "rightAligned" },
];

@Component({
    selector: "app-grid-demo-inventory-detail-grid",
    imports: [AgGridAngular],
    template: `
        <div class="grid-demo-inventory-detail" data-test="grid-demo-inventory-detail">
            <ag-grid-angular
                class="grid-demo-inventory-detail__grid"
                [modules]="modules"
                [theme]="theme"
                [columnDefs]="columnDefs"
                [rowData]="variants()"
                [domLayout]="'autoHeight'"
                [headerHeight]="38"
            />
        </div>
    `,
    styles: `
        :host {
            display: block;
            padding: var(--ds-space-2) 0;
        }

        .grid-demo-inventory-detail {
            min-width: 0;
        }

        .grid-demo-inventory-detail__grid {
            display: block;
            width: 100%;
            min-width: 0;
        }
    `,
})
export class GridDemoInventoryDetailGrid implements ICellRendererAngularComp {
    protected readonly modules = [...DETAIL_MODULES];
    protected readonly theme = dsGridTheme;
    protected readonly columnDefs = [...DETAIL_COLUMN_DEFS];
    private readonly variantsState = signal<InventoryVariant[]>([]);

    protected variants(): InventoryVariant[] {
        return this.variantsState();
    }

    agInit(params: ICellRendererParams<InventoryAlbum>): void {
        this.variantsState.set([...(params.data?.variantDetails ?? [])]);
    }

    refresh(params: ICellRendererParams<InventoryAlbum>): boolean {
        this.agInit(params);
        return true;
    }
}
