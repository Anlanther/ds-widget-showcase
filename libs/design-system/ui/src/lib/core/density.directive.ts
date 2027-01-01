import { Directive, input } from "@angular/core";
import { DsDensity } from "@design-system/tokens";

/**
 * Scopes a density scale (sm = 16px, md = 24px, lg = 32px) to a subtree.
 * Every component below the host inherits the scale until overridden.
 */
@Directive({
    selector: "[dsDensity]",
    host: {
        "[attr.data-ds-density]": "density() ?? null",
    },
})
export class DsDensityDirective {
    /** Density value applied to the subtree; inherits the surrounding density when unset. */
    readonly density = input<DsDensity | null>(null, { alias: "dsDensity" });
}
