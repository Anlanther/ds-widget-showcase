import { Component, signal } from "@angular/core";
import type { ICellRendererAngularComp } from "ag-grid-angular";
import type { ICellRendererParams } from "ag-grid-community";
import type { InventoryAlbum } from "@core-demo-service/core-demo-service";

@Component({
    selector: "app-grid-demo-price-cell",
    templateUrl: "./grid-demo-price-cell.html",
    styleUrl: "./grid-demo-price-cell.scss",
})
export class GridDemoPriceCell implements ICellRendererAngularComp {
    private readonly amountState = signal("");
    private readonly increaseState = signal("");

    protected amount(): string {
        return this.amountState();
    }

    protected increase(): string {
        return this.increaseState();
    }

    agInit(params: ICellRendererParams<InventoryAlbum>): void {
        this.amountState.set(
            params.valueFormatted ??
                (params.value === null || params.value === undefined
                    ? ""
                    : String(params.value)),
        );
        const increase = params.data?.priceIncrease;
        this.increaseState.set(
            increase === undefined ? "" : `${increase}% increase`,
        );
    }

    refresh(params: ICellRendererParams<InventoryAlbum>): boolean {
        this.agInit(params);
        return true;
    }
}
