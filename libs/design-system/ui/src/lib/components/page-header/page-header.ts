import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsPageHeaderLevel = 1 | 2 | 3;

@Component({
    selector: "ds-page-header",
    templateUrl: "./page-header.html",
    styleUrl: "./page-header.scss",
    host: {
        "[attr.data-level]": "level()",
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsPageHeader {
    readonly heading = input.required<string>();
    readonly headingId = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly level = input<DsPageHeaderLevel>(1);
    readonly size = input<DsSize | undefined>(undefined);
}
