import { Component, computed, signal } from "@angular/core";
import type { ITooltipAngularComp } from "ag-grid-angular";
import type { ITooltipParams } from "ag-grid-community";
import { DsBadge } from "@design-system/ui";
import {
    isGridTooltipContent,
    type GridTooltipContent,
} from "../columns/grid-column.model";

@Component({
    selector: "wk-grid-tooltip",
    imports: [DsBadge],
    templateUrl: "./grid-tooltip.html",
    styleUrl: "./grid-tooltip.scss",
})
export class WkGridTooltip implements ITooltipAngularComp {
    private readonly value = signal<unknown>(null);
    private readonly formattedValue = signal<string | null>(null);
    private readonly location = signal<string | undefined>(undefined);

    protected readonly isError = computed(
        () =>
            this.location() === "cellEditor" ||
            this.location() === "cellFormula",
    );

    protected readonly content = computed<GridTooltipContent | null>(() => {
        const value = this.value();
        return isGridTooltipContent(value) ? value : null;
    });

    protected readonly text = computed(() => {
        const value = this.value();
        if (value === null || value === undefined || value === "") {
            return this.formattedValue() ?? "";
        }
        return String(value);
    });

    agInit(params: ITooltipParams): void {
        this.value.set(params.value as unknown);
        this.formattedValue.set(params.valueFormatted ?? null);
        this.location.set(params.location);
    }
}
