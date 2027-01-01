import { Component, computed, input } from "@angular/core";
import { DsIconSize, DsSize } from "@design-system/tokens";
import { DsBadgeVariant } from "../badge/badge";
import { DsIcon } from "../icon/icon";

export type DsIconTileScale = "sm" | "md" | "lg";

const ICON_SIZES: Record<DsIconTileScale, DsIconSize> = {
    sm: "sm",
    md: "md",
    lg: "lg",
};

/** Tone-colored square or circular icon container built on DsIcon. */
@Component({
    selector: "ds-icon-tile",
    imports: [DsIcon],
    templateUrl: "./icon-tile.html",
    styleUrl: "./icon-tile.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-scale]": "scale()",
        "[attr.data-tone]": "tone()",
        "[attr.role]": "label() ? 'img' : null",
        "[attr.aria-label]": "label() ?? null",
        "[attr.aria-hidden]": "label() ? null : 'true'",
    },
})
export class DsIconTile {
    /** Icon registry key. */
    readonly icon = input.required<string>();
    /** Semantic tone or color treatment. */
    readonly tone = input<DsBadgeVariant>("primary");
    /** Tile scale mapped to control height and icon size steps. */
    readonly scale = input<DsIconTileScale>("md");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label that adds role img; omit for a decorative tile. */
    readonly label = input<string | undefined>(undefined);

    protected readonly iconSize = computed(
        () => ICON_SIZES[this.scale()],
    );
}
