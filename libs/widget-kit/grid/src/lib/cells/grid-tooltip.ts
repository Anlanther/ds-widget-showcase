import { Component, computed, signal } from "@angular/core";
import type { ITooltipAngularComp } from "ag-grid-angular";
import type { ITooltipParams } from "ag-grid-community";

@Component({
    selector: "wk-grid-tooltip",
    template: `<span class="wk-grid-tooltip__text">{{ text() }}</span>`,
    styles: `
        :host {
            display: inline-flex;
            max-width: 280px;
        }

        .wk-grid-tooltip__text {
            font-family: var(--ds-font-family);
            font-size: var(--ds-font-size-sm);
            line-height: var(--ds-line-height-normal);
            white-space: normal;
        }
    `,
})
export class WkGridTooltip implements ITooltipAngularComp {
    private readonly value = signal<unknown>(null);

    protected readonly text = computed(() => {
        const value = this.value();
        return value === null || value === undefined ? "" : String(value);
    });

    agInit(params: ITooltipParams): void {
        this.value.set(params.value as unknown);
    }
}
