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

/** Vertical navigation list with active state, variants, and collapsed mode. */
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
    /** Navigation item definitions. */
    readonly items = input<readonly DsNavItem[]>([]);
    /** Active item id; supports two-way binding. */
    readonly activeId = model<string | null>(null);
    /** Optional section heading hidden when collapsed. */
    readonly heading = input<string | undefined>(undefined);
    /** Accessible label for the navigation list. */
    readonly ariaLabel = input<string>("Navigation");
    /** Navigation list visual variant. */
    readonly variant = input<DsNavListVariant>("pill");
    /** Hides text and badges, centers icons, adds item titles, and shows a badge dot. */
    readonly collapsed = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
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
