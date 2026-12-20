import { Component, computed, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsGridGutter = "none" | "sm" | "md" | "lg" | number;

@Component({
    selector: "ds-grid-list",
    templateUrl: "./grid-list.html",
    styleUrl: "./grid-list.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[style.--ds-grid-gutter]": "gutterCss()",
        "[style.--ds-grid-row-height]": "rowHeightCss()",
    },
})
export class DsGridList {
    readonly cols = input<number | "auto">(2);
    readonly gutter = input<DsGridGutter>("md");
    readonly rowHeight = input<string>("auto");
    readonly minColWidth = input<string>("calc(var(--ds-size-base) * 8)");
    readonly size = input<DsSize | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);

    protected readonly columnsCss = computed(() => {
        const cols = this.cols();
        if (cols === "auto") {
            return `repeat(auto-fill, minmax(min(100%, ${this.minColWidth()}), 1fr))`;
        }
        const count = Math.max(1, Math.floor(Number(cols)) || 1);
        return `repeat(${count}, minmax(0, 1fr))`;
    });

    protected readonly gutterCss = computed(() => {
        const gutter = this.gutter();
        if (typeof gutter === "number") {
            const step = Math.min(8, Math.max(1, Math.floor(gutter)));
            return `var(--ds-space-${step})`;
        }
        switch (gutter) {
            case "none":
                return "0px";
            case "sm":
                return "var(--ds-space-2)";
            case "lg":
                return "var(--ds-space-5)";
            default:
                return "var(--ds-space-3)";
        }
    });

    protected readonly rowHeightCss = computed(() => {
        const value = this.rowHeight();
        return value === "auto" ? "auto" : value;
    });
}
