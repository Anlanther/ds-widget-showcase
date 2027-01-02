import { Component, computed, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import type { DsSpaceStep } from "../stack/stack";

export type DsAutoGridAlign = "start" | "center" | "end" | "stretch";

const ALIGNMENTS: Record<DsAutoGridAlign, string> = {
    start: "flex-start",
    center: "center",
    end: "flex-end",
    stretch: "stretch",
};

/** Wrapping auto-sizing grid with named container queries and projectable grid items. */
@Component({
    selector: "ds-auto-grid",
    templateUrl: "./auto-grid.html",
    styleUrl: "./auto-grid.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[style.--ds-auto-grid-gap]": "gapCss()",
        "[style.--ds-auto-grid-align]": "alignCss()",
    },
})
export class DsAutoGrid {
    /** Spacing step between wrapped items mapped to space tokens. */
    readonly gap = input<DsSpaceStep>(3);
    /** Cross-axis alignment of items within a row. */
    readonly align = input<DsAutoGridAlign>("start");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label on the inner group container. */
    readonly ariaLabel = input<string | undefined>(undefined);

    protected readonly gapCss = computed(() => `var(--ds-space-${this.gap()})`);
    protected readonly alignCss = computed(() => ALIGNMENTS[this.align()]);
}
