import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsBadgeVariant } from "../badge/badge";
import { DsSpinner } from "../spinner/spinner";
import { DsIconTile } from "../icon-tile/icon-tile";

@Component({
    selector: "ds-empty-state",
    imports: [DsIconTile, DsSpinner],
    templateUrl: "./empty-state.html",
    styleUrl: "./empty-state.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-framed]": "framed() ? 'true' : null",
        "[attr.data-fill]": "fill() ? 'true' : null",
    },
})
export class DsEmptyState {
    readonly loading = input<boolean>(false);
    readonly loadingLabel = input<string>("Loading");
    readonly icon = input<string | undefined>(undefined);
    readonly tone = input<DsBadgeVariant>("neutral");
    readonly heading = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly framed = input<boolean>(false);
    readonly fill = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);
}
