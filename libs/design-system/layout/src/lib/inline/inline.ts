import { Component, computed, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import type { DsSpaceStep } from "../stack/stack";

export type DsInlineAlign = "start" | "center" | "end" | "baseline" | "stretch";
export type DsInlineJustify = "start" | "center" | "end" | "between";

const ALIGNMENTS: Record<DsInlineAlign, string> = {
    start: "flex-start",
    center: "center",
    end: "flex-end",
    baseline: "baseline",
    stretch: "stretch",
};

const JUSTIFICATIONS: Record<DsInlineJustify, string> = {
    start: "flex-start",
    center: "center",
    end: "flex-end",
    between: "space-between",
};

/** Horizontal flex layout with token spacing, alignment, and wrapping. */
@Component({
    selector: "ds-inline",
    templateUrl: "./inline.html",
    styleUrl: "./inline.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[style.align-items]": "alignCss()",
        "[style.justify-content]": "justifyCss()",
        "[style.flex-wrap]": "wrap() ? 'wrap' : 'nowrap'",
        "[style.--ds-inline-gap]": "gapCss()",
    },
})
export class DsInline {
    /** Spacing step between items mapped to space tokens. */
    readonly gap = input<DsSpaceStep>(2);
    /** Cross-axis alignment. */
    readonly align = input<DsInlineAlign>("center");
    /** Main-axis justification. */
    readonly justify = input<DsInlineJustify>("start");
    /** Allows items to wrap onto multiple lines. */
    readonly wrap = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly gapCss = computed(
        () => `var(--ds-space-${this.gap()})`,
    );
    protected readonly alignCss = computed(() => ALIGNMENTS[this.align()]);
    protected readonly justifyCss = computed(
        () => JUSTIFICATIONS[this.justify()],
    );
}
