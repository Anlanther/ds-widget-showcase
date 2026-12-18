import {
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsBadge, DsBadgeVariant, DsIcon } from "@design-system/ui";

export type DsNavListVariant = "pill" | "plain";

export interface DsNavItem {
    readonly id: string;
    readonly label: string;
    readonly icon?: string;
    readonly description?: string;
    readonly badge?: string | number;
    readonly badgeVariant?: DsBadgeVariant;
    readonly disabled?: boolean;
}

@Component({
    selector: "ds-nav-list",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon, DsBadge],
    templateUrl: "./nav-list.html",
    styleUrl: "./nav-list.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsNavList {
    readonly items = input<readonly DsNavItem[]>([]);
    readonly activeId = model<string | null>(null);
    readonly heading = input<string | undefined>(undefined);
    readonly ariaLabel = input<string>("Navigation");
    readonly variant = input<DsNavListVariant>("pill");
    readonly size = input<DsSize | undefined>(undefined);

    readonly itemSelect = output<DsNavItem>();

    protected select(item: DsNavItem): void {
        if (item.disabled) {
            return;
        }
        if (this.activeId() !== item.id) {
            this.activeId.set(item.id);
        }
        this.itemSelect.emit(item);
    }
}
