import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsListInset = "none" | "sm" | "md";

@Component({
    selector: "ds-list",
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: "./list.html",
    styleUrl: "./list.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsList {
    readonly dense = input<boolean>(false);
    readonly bordered = input<boolean>(false);
    readonly divided = input<boolean>(false);
    readonly inset = input<DsListInset>("none");
    readonly size = input<DsSize | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
}
