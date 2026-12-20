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
    readonly icon = input.required<string>();
    readonly tone = input<DsBadgeVariant>("primary");
    readonly scale = input<DsIconTileScale>("md");
    readonly size = input<DsSize | undefined>(undefined);
    readonly label = input<string | undefined>(undefined);

    protected readonly iconSize = computed(
        () => ICON_SIZES[this.scale()],
    );
}
