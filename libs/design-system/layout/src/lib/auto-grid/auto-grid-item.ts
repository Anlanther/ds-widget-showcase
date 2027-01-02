import { Component, computed, input } from "@angular/core";

const DEFAULT_MIN_WIDTH = "calc(var(--ds-size-base) * 12)";

/** Item for ds-auto-grid with per-item min and max width sizing. */
@Component({
    selector: "ds-auto-grid-item",
    templateUrl: "./auto-grid-item.html",
    styleUrl: "./auto-grid-item.scss",
    host: {
        "[attr.data-stack]": "stack() ? 'true' : null",
        "[style.--ds-auto-grid-item-min]": "minWidthCss()",
        "[style.--ds-auto-grid-item-max]": "maxWidthCss()",
        "[style.--ds-auto-grid-item-grow]": "growCss()",
    },
})
export class DsAutoGridItem {
    /** Minimum item width as any CSS length or token expression. */
    readonly minWidth = input<string>(DEFAULT_MIN_WIDTH);
    /** Maximum item width; leave unset for no maximum. */
    readonly maxWidth = input<string | undefined>(undefined);
    /** Relative grow factor when row space remains. */
    readonly grow = input<number>(1);
    /** Stacks the item full width below the shared sm container breakpoint when true. */
    readonly stack = input<boolean>(true);

    protected readonly minWidthCss = computed(() => {
        const value = this.minWidth().trim();
        return value.length > 0 ? value : DEFAULT_MIN_WIDTH;
    });
    protected readonly maxWidthCss = computed(() => {
        const value = this.maxWidth()?.trim();
        return value !== undefined && value.length > 0 ? value : "none";
    });
    protected readonly growCss = computed(() => {
        const value = this.grow();
        return String(Number.isFinite(value) ? Math.max(0, value) : 1);
    });
}
