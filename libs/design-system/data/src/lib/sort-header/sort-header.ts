import { ChangeDetectionStrategy, Component, input, output } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

export type DsSortDirection = "asc" | "desc";

@Component({
    selector: "ds-sort-header",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon],
    templateUrl: "./sort-header.html",
    styleUrl: "./sort-header.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsSortHeader {
    readonly columnId = input.required<string>();
    readonly label = input<string | undefined>(undefined);
    readonly direction = input<DsSortDirection | null>(null);
    readonly startDirection = input<DsSortDirection>("asc");
    readonly disabled = input<boolean>(false);
    readonly ariaLabel = input<string | undefined>(undefined);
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
