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

/** Marks projected content as the header trailing action area. */
@Directive({
    selector: "[dsHeaderAction]",
})
export class DsHeaderAction {}

/** Compact heading block with optional icon tile, subtitle, and action slot. */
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

    /** Visible heading text. */
    readonly heading = input<string | undefined>(undefined);
    /** Optional id for the heading element. */
    readonly headingId = input<string | undefined>(undefined);
    /** Optional secondary heading or supporting text. */
    readonly subtitle = input<string | undefined>(undefined);
    /** Optional id for the subtitle element. */
    readonly subtitleId = input<string | undefined>(undefined);
    /** Heading level from 1 through 6 that selects the heading element. */
    readonly level = input<DsHeaderLevel>(2);
    /** Heading typography size. */
    readonly headingSize = input<DsHeaderHeadingSize>("lg");
    /** Muted subtitle typography size. */
    readonly subtitleSize = input<DsHeaderSubtitleSize>("sm");
    /** Icon registry key. */
    readonly icon = input<string | undefined>(undefined);
    /** Tone applied to the icon tile. */
    readonly iconTone = input<DsBadgeVariant>("primary");
    /** Icon tile scale. */
    readonly iconScale = input<DsIconTileScale>("md");
    /** Places the icon tile before or after the titles and action. */
    readonly iconPosition = input<DsHeaderIconPosition>("start");
    /** Spacing step between the icon, titles, and actions. */
    readonly gap = input<DsHeaderGap>(3);
    /** Vertical alignment of the row items. */
    readonly align = input<DsHeaderAlign>("start");
    /** Truncates the heading and subtitle to one line. */
    readonly truncate = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly hasAction = computed(() => Boolean(this.action()));
    protected readonly gapCss = computed(() => `var(--ds-space-${this.gap()})`);
}
