import { Component, computed, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsStackAlign = "stretch" | "start" | "center" | "end";
export type DsSpaceStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const ALIGNMENTS: Record<DsStackAlign, string> = {
    stretch: "stretch",
    start: "flex-start",
    center: "center",
    end: "flex-end",
};

/** Vertical flex layout with token spacing and alignment. */
@Component({
    selector: "ds-stack",
    templateUrl: "./stack.html",
    styleUrl: "./stack.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[style.align-items]": "alignCss()",
        "[style.--ds-stack-gap]": "gapCss()",
    },
})
export class DsStack {
    /** Spacing step between items mapped to space tokens. */
    readonly gap = input<DsSpaceStep>(3);
    /** Cross-axis alignment. */
    readonly align = input<DsStackAlign>("stretch");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly gapCss = computed(
        () => `var(--ds-space-${this.gap()})`,
    );
    protected readonly alignCss = computed(() => ALIGNMENTS[this.align()]);
}
