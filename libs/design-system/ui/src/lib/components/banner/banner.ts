import { Component, Directive, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "../icon/icon";

export type DsBannerTone = "info" | "success" | "warning" | "danger";
export type DsBannerRole = "status" | "alert" | "note";

/** Marks projected content as the banner action. */
@Directive({
    selector: "[dsBannerAction]",
})
export class DsBannerAction {}

/** Inline status or alert callout with tone, icon, and action slot. */
@Component({
    selector: "ds-banner",
    imports: [DsIcon],
    templateUrl: "./banner.html",
    styleUrl: "./banner.scss",
    host: {
        "[attr.role]": "role()",
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsBanner {
    /** Banner tone using subtle, border, and foreground tone tokens. */
    readonly tone = input<DsBannerTone>("info");
    /** Optional leading icon. */
    readonly icon = input<string | undefined>(undefined);
    /** ARIA role applied to the banner; default status. */
    readonly role = input<DsBannerRole>("status");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
}
