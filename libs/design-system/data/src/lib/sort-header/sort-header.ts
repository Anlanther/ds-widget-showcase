import { Component, input, output } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

export type DsSortDirection = "asc" | "desc";

/** Standalone sortable header button with direction chevrons. */
@Component({
    selector: "ds-sort-header",
    imports: [DsIcon],
    templateUrl: "./sort-header.html",
    styleUrl: "./sort-header.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsSortHeader {
    /** Column id for the sort header. */
    readonly columnId = input.required<string>();
    /** Visible label; when falsy, projected content renders as the label. */
    readonly label = input<string | undefined>(undefined);
    /** Active sort direction, or null when unsorted. */
    readonly direction = input<DsSortDirection | null>(null);
    /** Direction emitted when the current direction is null. */
    readonly startDirection = input<DsSortDirection>("asc");
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Accessible label applied to the sort button. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    readonly sortRequest = output<DsSortDirection>();

    protected toggle(): void {
        if (this.disabled()) {
            return;
        }
        const current = this.direction();
        const next: DsSortDirection =
            current === null
                ? this.startDirection()
                : current === "asc"
                  ? "desc"
                  : "asc";
        this.sortRequest.emit(next);
    }
}
