import { Component, computed, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsGridGutter = "none" | "sm" | "md" | "lg" | number;

/** Responsive CSS grid that projects grid tile items. */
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
    /** Column count or auto to fill tracks using minColWidth. */
    readonly cols = input<number | "auto">(2);
    /** Gutter size mapped to the grid gutter custom property. */
    readonly gutter = input<DsGridGutter>("md");
    /** Sets the grid row height custom property. */
    readonly rowHeight = input<string>("auto");
    /** Minimum column width used only in auto mode. */
    readonly minColWidth = input<string>("calc(var(--ds-size-base) * 8)");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label on the list container. */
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
