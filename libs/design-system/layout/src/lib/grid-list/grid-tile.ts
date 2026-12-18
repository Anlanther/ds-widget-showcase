import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";

@Component({
    selector: "ds-grid-tile",
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: "./grid-tile.html",
    styleUrl: "./grid-tile.scss",
    host: {
        "[style.grid-column]": "columnSpan()",
        "[style.grid-row]": "rowSpan()",
    },
})
export class DsGridTile {
    readonly colspan = input<number>(1);
    readonly rowspan = input<number>(1);

    protected readonly columnSpan = computed(
        () => `span ${Math.max(1, this.colspan())}`,
    );
    protected readonly rowSpan = computed(
        () => `span ${Math.max(1, this.rowspan())}`,
    );
}
