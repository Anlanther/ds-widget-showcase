import { Component, signal } from "@angular/core";
import type { ICellRendererAngularComp } from "ag-grid-angular";
import type { ICellRendererParams } from "ag-grid-community";
import type { InventoryAlbum } from "@core-demo-service/core-demo-service";

@Component({
    selector: "app-grid-demo-stock-cell",
    templateUrl: "./grid-demo-stock-cell.html",
    styleUrl: "./grid-demo-stock-cell.scss",
})
export class GridDemoStockCell implements ICellRendererAngularComp {
    private readonly availableState = signal(0);
    private readonly variantsState = signal("");

    protected available(): number {
        return this.availableState();
    }

    protected variants(): string {
        return this.variantsState();
    }

    agInit(params: ICellRendererParams<InventoryAlbum>): void {
        const data = params.data;
        this.availableState.set(data?.available ?? 0);
        this.variantsState.set(
            data ? `${data.variants} Variants` : "0 Variants",
        );
    }

    refresh(params: ICellRendererParams<InventoryAlbum>): boolean {
        this.agInit(params);
        return true;
    }
}
