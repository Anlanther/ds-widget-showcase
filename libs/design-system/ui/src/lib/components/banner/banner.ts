import { Component, Directive, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "../icon/icon";

export type DsBannerTone = "info" | "success" | "warning" | "danger";
export type DsBannerRole = "status" | "alert" | "note";

@Directive({
    selector: "[dsBannerAction]",
})
export class DsBannerAction {}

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
    readonly tone = input<DsBannerTone>("info");
    readonly icon = input<string | undefined>(undefined);
    readonly role = input<DsBannerRole>("status");
    readonly size = input<DsSize | undefined>(undefined);
}
