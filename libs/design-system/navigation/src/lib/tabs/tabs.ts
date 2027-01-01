import {
    Component,
    ElementRef,
    Injector,
    afterNextRender,
    afterRenderEffect,
    inject,
    input,
    model,
    output,
    viewChildren,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsBadge, DsBadgeVariant, DsIcon } from "@design-system/ui";

export type DsTabsVariant = "line" | "pill";

export interface DsTabItem {
    readonly id: string;
    readonly label: string;
    readonly icon?: string;
    readonly badge?: string | number;
    readonly badgeVariant?: DsBadgeVariant;
    readonly disabled?: boolean;
    readonly closable?: boolean;
    readonly group?: string;
    readonly testId?: string;
}

/** Tab list with active state, variants, icons, badges, and closable tabs. */
@Component({
    selector: "ds-tabs",
    imports: [DsIcon, DsBadge],
    templateUrl: "./tabs.html",
    styleUrl: "./tabs.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-stretch]": 'stretch() ? "true" : null',
    },
})
export class DsTabs {
    private readonly injector = inject(Injector);
    private readonly tabButtons =
        viewChildren<ElementRef<HTMLButtonElement>>("tabButton");
    private pendingFocusId: string | null = null;

    /** Tab definitions. */
    readonly tabs = input<readonly DsTabItem[]>([]);
    /** Active tab id; supports two-way binding. */
    readonly activeId = model<string | null>(null);
    /** Tab visual variant. */
    readonly variant = input<DsTabsVariant>("line");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label for the tab list. */
    readonly ariaLabel = input<string>("Tabs");
    /** Prefix for each close button label. */
    readonly closeLabel = input<string>("Close");
    /** Stretches tabs across the available width. */
    readonly stretch = input<boolean>(false);

    readonly tabChange = output<DsTabItem>();
    readonly tabClose = output<DsTabItem>();

    constructor() {
        afterRenderEffect(() => {
            const activeId = this.activeId();
            if (!activeId) {
                return;
            }
            const index = this.tabs().findIndex((tab) => tab.id === activeId);
            this.tabButtons()[index]?.nativeElement.scrollIntoView({
                block: "nearest",
                inline: "nearest",
            });
        });
    }

    protected select(tab: DsTabItem): void {
        if (tab.disabled) {
            return;
        }
        if (this.activeId() === tab.id) {
            return;
        }
        this.activeId.set(tab.id);
        this.tabChange.emit(tab);
    }

    protected requestClose(tab: DsTabItem, index: number): void {
        if (!tab.closable) {
            return;
        }
        const remaining = this.tabs().filter((item) => item.id !== tab.id);
        const next = remaining[Math.min(index, remaining.length - 1)];
        this.pendingFocusId = next?.id ?? null;
        this.tabClose.emit(tab);
        afterNextRender(() => this.focusPendingTab(), {
            injector: this.injector,
        });
    }

    protected closeAriaLabel(tab: DsTabItem): string {
        return `${this.closeLabel()} ${tab.label}`;
    }

    protected isGroupStart(index: number): boolean {
        if (index <= 0) {
            return false;
        }
        const tabs = this.tabs();
        return tabs[index - 1]?.group !== tabs[index]?.group;
    }

    protected onKeydown(event: KeyboardEvent, index: number): void {
        const tabs = this.tabs();
        const enabledIndexes = tabs
            .map((tab, i) => (tab.disabled ? -1 : i))
            .filter((i) => i >= 0);
        if (enabledIndexes.length === 0) {
            return;
        }

        let nextIndex: number;
        switch (event.key) {
            case "ArrowRight":
            case "ArrowDown": {
                nextIndex = this.relativeIndex(enabledIndexes, index, 1);
                break;
            }
            case "ArrowLeft":
            case "ArrowUp": {
                nextIndex = this.relativeIndex(enabledIndexes, index, -1);
                break;
            }
            case "Home": {
                nextIndex = enabledIndexes[0];
                break;
            }
            case "End": {
                nextIndex = enabledIndexes[enabledIndexes.length - 1];
                break;
            }
            default:
                return;
        }

        event.preventDefault();
        const nextTab = tabs[nextIndex];
        this.select(nextTab);
        this.tabButtons()[nextIndex]?.nativeElement.focus();
    }

    private relativeIndex(
        enabledIndexes: readonly number[],
        currentIndex: number,
        delta: number,
    ): number {
        const position = enabledIndexes.indexOf(currentIndex);
        const start = position >= 0 ? position : 0;
        const nextPosition =
            (start + delta + enabledIndexes.length) % enabledIndexes.length;
        return enabledIndexes[nextPosition];
    }

    private focusPendingTab(): void {
        const tabId = this.pendingFocusId;
        this.pendingFocusId = null;
        if (!tabId) {
            return;
        }
        const index = this.tabs().findIndex((tab) => tab.id === tabId);
        if (index >= 0) {
            this.tabButtons()[index]?.nativeElement.focus();
        }
    }
}
