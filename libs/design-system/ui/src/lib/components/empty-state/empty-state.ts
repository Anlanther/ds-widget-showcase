import { Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsBadgeVariant } from "../badge/badge";
import { DsSpinner } from "../spinner/spinner";
import { DsIconTile } from "../icon-tile/icon-tile";

/** Centered empty, loading, or error state with optional icon tile and actions. */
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
    /** Renders a spinner instead of the icon tile. */
    readonly loading = input<boolean>(false);
    /** Accessible label for the spinner. */
    readonly loadingLabel = input<string>("Loading");
    /** Optional icon shown in a large icon tile. */
    readonly icon = input<string | undefined>(undefined);
    /** Controls the icon tile tone. */
    readonly tone = input<DsBadgeVariant>("neutral");
    /** Optional heading rendered as an h2. */
    readonly heading = input<string | undefined>(undefined);
    /** Optional supporting text. */
    readonly description = input<string | undefined>(undefined);
    /** Adds the dashed border and surface background. */
    readonly framed = input<boolean>(false);
    /** Stretches to fill a flex parent with scrolling if needed. */
    readonly fill = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
}
