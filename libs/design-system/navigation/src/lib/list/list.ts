import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsListInset = "none" | "sm" | "md";

/** Container for list item rows with density-aware spacing and treatments. */
@Component({
    selector: "ds-list",
    templateUrl: "./list.html",
    styleUrl: "./list.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsList {
    /** Reduces row spacing through dense styling. */
    readonly dense = input<boolean>(false);
    /** Draws a surrounding border. */
    readonly bordered = input<boolean>(false);
    /** Draws separators between rows. */
    readonly divided = input<boolean>(false);
    /** Adds inset spacing through data-inset. */
    readonly inset = input<DsListInset>("none");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label on the inner list container. */
    readonly ariaLabel = input<string | undefined>(undefined);
}
