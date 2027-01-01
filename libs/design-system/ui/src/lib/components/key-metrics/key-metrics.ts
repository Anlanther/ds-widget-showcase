import { Component, computed, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsKeyMetricsGutter = "none" | "sm" | "md" | "lg" | number;

/** Responsive grid container for projected key metric items. */
@Component({
    selector: "ds-key-metrics",
    templateUrl: "./key-metrics.html",
    styleUrl: "./key-metrics.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[style.--ds-key-metrics-gutter]": "gutterCss()",
    },
})
export class DsKeyMetrics {
    /** Column count or auto to fill tracks from minColWidth. */
    readonly cols = input<number | "auto">("auto");
    /** Minimum column width used when cols is auto. */
    readonly minColWidth = input<string>("150px");
    /** Gap between metric tiles mapped to density spacing tokens. */
    readonly gutter = input<DsKeyMetricsGutter>("md");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label fallback used when no visible label is provided. */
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
}
