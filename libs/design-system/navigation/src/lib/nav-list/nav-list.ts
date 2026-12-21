import { Component, input, model, output } from "@angular/core";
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
    readonly ariaLabel?: string;
    readonly disabled?: boolean;
    readonly testId?: string;
}

@Component({
    selector: "ds-nav-list",
    imports: [DsIcon, DsBadge],
    templateUrl: "./nav-list.html",
    styleUrl: "./nav-list.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-collapsed]": "collapsed() ? 'true' : null",
    },
})
export class DsNavList {
    readonly items = input<readonly DsNavItem[]>([]);
    readonly activeId = model<string | null>(null);
    readonly heading = input<string | undefined>(undefined);
    readonly ariaLabel = input<string>("Navigation");
    readonly variant = input<DsNavListVariant>("pill");
    readonly collapsed = input<boolean>(false);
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

    protected itemAriaLabel(item: DsNavItem): string | null {
        if (!this.collapsed()) {
            return null;
        }
        return item.ariaLabel ?? item.label;
    }

    protected itemTitle(item: DsNavItem): string | null {
        if (!this.collapsed()) {
            return null;
        }
        return item.badge !== undefined
            ? `${item.label} · ${item.badge}`
            : item.label;
    }
}
