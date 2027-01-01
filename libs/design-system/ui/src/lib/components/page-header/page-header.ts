import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsPageHeaderLevel = 1 | 2 | 3;

/** Page or section heading group with description and end-aligned content. */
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
    /** Page or section heading text; required. */
    readonly heading = input.required<string>();
    /** Optional id for the heading element. */
    readonly headingId = input<string | undefined>(undefined);
    /** Optional supporting paragraph. */
    readonly description = input<string | undefined>(undefined);
    /** Heading level from 1 through 3 that selects the heading tag and size. */
    readonly level = input<DsPageHeaderLevel>(1);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
}
