import { Component, afterRenderEffect, input, viewChild } from "@angular/core";
import type { ITooltipParams } from "ag-grid-community";
import { WkGridTooltip } from "../../src/lib/cells/grid-tooltip";

export type GridTooltipStoryLocation = "cellEditor" | "cellFormula";

@Component({
    selector: "sb-grid-tooltip-error-harness",
    imports: [WkGridTooltip],
    template: `
        <div style="padding: var(--ds-space-4);">
            <wk-grid-tooltip />
        </div>
    `,
})
export class GridTooltipErrorHarness {
    readonly value = input<unknown>(undefined);
    readonly formattedValue = input<string | null>(null);
    readonly location = input<GridTooltipStoryLocation>("cellEditor");

    private readonly tooltip = viewChild(WkGridTooltip);

    constructor() {
        afterRenderEffect(() => {
            const tooltip = this.tooltip();
            if (!tooltip) {
                return;
            }
            tooltip.agInit({
                value: this.value(),
                valueFormatted: this.formattedValue(),
                location: this.location(),
            } as ITooltipParams);
        });
    }
}
