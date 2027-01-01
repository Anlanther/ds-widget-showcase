import { Component, computed, input } from "@angular/core";

/** Grid item for use inside a grid list with optional column and row spans. */
@Component({
    selector: "ds-grid-tile",
    templateUrl: "./grid-tile.html",
    styleUrl: "./grid-tile.scss",
    host: {
        "[style.grid-column]": "columnSpan()",
        "[style.grid-row]": "rowSpan()",
    },
})
export class DsGridTile {
    /** Number of grid columns the tile spans; clamped to a minimum of 1. */
    readonly colspan = input<number>(1);
    /** Number of grid rows the tile spans; clamped to a minimum of 1. */
    readonly rowspan = input<number>(1);

    protected readonly columnSpan = computed(
        () => `span ${Math.max(1, this.colspan())}`,
    );
    protected readonly rowSpan = computed(
        () => `span ${Math.max(1, this.rowspan())}`,
    );
}
