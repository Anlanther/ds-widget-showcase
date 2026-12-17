import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    model,
    output,
    viewChildren,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsBadge, DsBadgeVariant } from "../badge/badge";
import { DsIcon } from "../icon/icon";

export type DsTabsVariant = "line" | "pill";

export interface DsTabItem {
    readonly id: string;
    readonly label: string;
    readonly icon?: string;
    readonly badge?: string | number;
    readonly badgeVariant?: DsBadgeVariant;
    readonly disabled?: boolean;
}

@Component({
    selector: "ds-tabs",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon, DsBadge],
    templateUrl: "./tabs.html",
    styleUrl: "./tabs.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-stretch]": 'stretch() ? "true" : null',
    },
})
export class DsTabs {
    private readonly tabButtons =
        viewChildren<ElementRef<HTMLButtonElement>>("tabButton");

    readonly tabs = input<readonly DsTabItem[]>([]);
    readonly activeId = model<string | null>(null);
    readonly variant = input<DsTabsVariant>("line");
    readonly size = input<DsSize | undefined>(undefined);
    readonly ariaLabel = input<string>("Tabs");
    readonly stretch = input<boolean>(false);

    readonly tabChange = output<DsTabItem>();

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
}
