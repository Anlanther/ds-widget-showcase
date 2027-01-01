import { Component, Directive, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsToolbarVariant = "default" | "flat" | "raised" | "sunken";

/** Marks projected content as the toolbar start area. */
@Directive({
    selector: "[dsToolbarStart]",
})
export class DsToolbarStart {}

/** Marks projected content as the toolbar center area. */
@Directive({
    selector: "[dsToolbarCenter]",
})
export class DsToolbarCenter {}

/** Marks projected content as the toolbar end area. */
@Directive({
    selector: "[dsToolbarEnd]",
})
export class DsToolbarEnd {}

/** Horizontal action bar with start, center, and end projection areas. */
@Component({
    selector: "ds-toolbar",
    templateUrl: "./toolbar.html",
    styleUrl: "./toolbar.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsToolbar {
    /** Toolbar visual variant. */
    readonly variant = input<DsToolbarVariant>("default");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label on the inner toolbar bar; default Toolbar. */
    readonly ariaLabel = input<string>("Toolbar");
    /** Makes the component sticky when true. */
    readonly sticky = input<boolean>(false);
}
