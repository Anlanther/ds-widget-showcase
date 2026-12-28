import {
    Component,
    computed,
    contentChild,
    Directive,
    input,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsBadgeVariant } from "../badge/badge";
import { DsIconTile, DsIconTileScale } from "../icon-tile/icon-tile";

export type DsHeaderLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type DsHeaderHeadingSize = "sm" | "md" | "lg" | "xl" | "2xl";
export type DsHeaderSubtitleSize = "xs" | "sm" | "md" | "lg";
export type DsHeaderAlign = "start" | "center";
export type DsHeaderGap = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type DsHeaderIconPosition = "start" | "end";

@Directive({
    selector: "[dsHeaderAction]",
})
export class DsHeaderAction {}

@Component({
    selector: "ds-header",
    imports: [DsIconTile],
    templateUrl: "./header.html",
    styleUrl: "./header.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-heading-size]": "headingSize()",
        "[attr.data-subtitle-size]": "subtitleSize()",
        "[attr.data-align]": "align()",
        "[attr.data-icon-position]": "iconPosition()",
        "[attr.data-truncate]": "truncate() ? 'true' : null",
        "[style.--ds-header-gap]": "gapCss()",
    },
})
export class DsHeader {
    private readonly action = contentChild(DsHeaderAction);

    readonly heading = input<string | undefined>(undefined);
    readonly headingId = input<string | undefined>(undefined);
    readonly subtitle = input<string | undefined>(undefined);
    readonly subtitleId = input<string | undefined>(undefined);
    readonly level = input<DsHeaderLevel>(2);
    readonly headingSize = input<DsHeaderHeadingSize>("lg");
    readonly subtitleSize = input<DsHeaderSubtitleSize>("sm");
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsBadgeVariant>("primary");
    readonly iconScale = input<DsIconTileScale>("md");
    readonly iconPosition = input<DsHeaderIconPosition>("start");
    readonly gap = input<DsHeaderGap>(3);
    readonly align = input<DsHeaderAlign>("start");
    readonly truncate = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly hasAction = computed(() => Boolean(this.action()));
    protected readonly gapCss = computed(() => `var(--ds-space-${this.gap()})`);
}
