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
    readonly gap = input<DsSpaceStep>(2);
    readonly align = input<DsInlineAlign>("center");
    readonly justify = input<DsInlineJustify>("start");
    readonly wrap = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly gapCss = computed(
        () => `var(--ds-space-${this.gap()})`,
    );
    protected readonly alignCss = computed(() => ALIGNMENTS[this.align()]);
    protected readonly justifyCss = computed(
        () => JUSTIFICATIONS[this.justify()],
    );
}
