import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    computed,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
    viewChildren,
} from "@angular/core";
import { DsSize } from '@design-system/tokens';
import {
    DsButtonVariant,
    DsIcon,
    DsIconButton,
    DsIconButtonShape,
} from '@design-system/ui';

export type DsMenuPlacement =
    "bottom-start" | "bottom-end" | "top-start" | "top-end";

export type DsMenuSelectionMode = "none" | "single";

export interface DsMenuItem {
    readonly id: string;
    readonly label: string;
    readonly description?: string;
    readonly meta?: string;
    readonly icon?: string;
    readonly disabled?: boolean;
    readonly danger?: boolean;
    readonly separatorBefore?: boolean;
}

let nextMenuId = 0;

@Component({
    selector: "ds-menu",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIconButton, DsIcon],
    templateUrl: './menu.html',
    styleUrl: './menu.scss',
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[style.--ds-menu-min-width]": "minWidth() ?? null",
        "(document:pointerdown)": "onDocumentPointerdown($event)",
        "(document:keydown)": "onDocumentKeydown($event)",
    },
})
export class DsMenu {
    private readonly elementRef = inject(ElementRef<HTMLElement>);
    private readonly trigger = viewChild(DsIconButton);
    private readonly itemButtons =
        viewChildren<ElementRef<HTMLButtonElement>>("itemButton");
    private readonly fallbackId = `ds-menu-${++nextMenuId}`;

    readonly items = input<readonly DsMenuItem[]>([]);
    readonly heading = input<string | undefined>(undefined);
    readonly placement = input<DsMenuPlacement>("bottom-end");
    readonly selectionMode = input<DsMenuSelectionMode>("none");
    readonly closeOnSelect = input<boolean>(true);
    readonly size = input<DsSize | undefined>(undefined);
    readonly ariaLabel = input<string>("Menu");
    readonly minWidth = input<string | undefined>(undefined);
    readonly triggerIcon = input<string>("more-horizontal");
    readonly triggerLabel = input<string>("Open menu");
    readonly triggerVariant = input<DsButtonVariant>("ghost");
    readonly triggerShape = input<DsIconButtonShape>("circle");
    readonly triggerBadge = input<string | number | undefined>(undefined);
    readonly open = model<boolean>(false);
    readonly selectedId = model<string | null>(null);

    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly itemSelect = output<DsMenuItem>();

    protected readonly panelId = `${this.fallbackId}-panel`;
    protected readonly activeIndex = signal(0);
    protected readonly isCheckable = computed(
        () => this.selectionMode() === "single",
    );
    protected readonly itemRole = computed(() =>
        this.isCheckable() ? "menuitemradio" : "menuitem",
    );

    toggleFromTrigger(): void {
        if (this.open()) {
            this.close(true);
        } else {
            this.openMenu("selected");
        }
    }

    close(restoreFocus: boolean): void {
        if (!this.open()) {
            return;
        }
        this.open.set(false);
        this.closed.emit();
        if (restoreFocus) {
            this.trigger()?.focus();
        }
    }

    protected selectItem(item: DsMenuItem): void {
        if (item.disabled) {
            return;
        }
        if (this.isCheckable()) {
            this.selectedId.set(item.id);
        }
        this.itemSelect.emit(item);
        if (this.closeOnSelect()) {
            this.close(true);
        }
    }

    protected onItemFocus(index: number): void {
        this.activeIndex.set(index);
    }

    protected onPanelKeydown(event: KeyboardEvent): void {
        switch (event.key) {
            case "Escape": {
                event.preventDefault();
                event.stopPropagation();
                this.close(true);
                return;
            }
            case "Tab": {
                this.close(false);
                return;
            }
            case "ArrowDown": {
                event.preventDefault();
                this.moveFocus(1);
                return;
            }
            case "ArrowUp": {
                event.preventDefault();
                this.moveFocus(-1);
                return;
            }
            case "Home": {
                event.preventDefault();
                this.focusBoundary("first");
                return;
            }
            case "End": {
                event.preventDefault();
                this.focusBoundary("last");
                return;
            }
            default:
                return;
        }
    }

    protected onDocumentPointerdown(event: PointerEvent): void {
        if (!this.open()) {
            return;
        }
        const target = event.target;
        if (
            target instanceof Node &&
            !this.elementRef.nativeElement.contains(target)
        ) {
            this.close(false);
        }
    }

    protected onDocumentKeydown(event: KeyboardEvent): void {
        if (this.open() && event.key === "Escape") {
            this.close(true);
        }
    }

    private openMenu(focus: "first" | "last" | "selected"): void {
        const items = this.items();
        const enabledIndexes = this.enabledIndexes();
        let targetIndex: number;

        if (enabledIndexes.length === 0) {
            targetIndex = 0;
        } else {
            const selectedIndex =
                focus === "selected"
                    ? items.findIndex(
                          (item) =>
                              !item.disabled && item.id === this.selectedId(),
                      )
                    : -1;

            if (selectedIndex >= 0) {
                targetIndex = selectedIndex;
            } else if (focus === "last") {
                targetIndex = enabledIndexes[enabledIndexes.length - 1];
            } else {
                targetIndex = enabledIndexes[0];
            }
        }

        this.activeIndex.set(targetIndex);
        this.open.set(true);
        this.opened.emit();
        setTimeout(() => {
            if (this.open()) {
                this.focusItem(targetIndex);
            }
        }, 0);
    }

    private enabledIndexes(): number[] {
        return this.items()
            .map((item, index) => (item.disabled ? -1 : index))
            .filter((index) => index >= 0);
    }

    private moveFocus(delta: number): void {
        const enabled = this.enabledIndexes();
        if (enabled.length === 0) {
            return;
        }
        const current = enabled.indexOf(this.activeIndex());
        const start = current >= 0 ? current : 0;
        const next = (start + delta + enabled.length) % enabled.length;
        this.focusItem(enabled[next]);
    }

    private focusBoundary(boundary: "first" | "last"): void {
        const enabled = this.enabledIndexes();
        if (enabled.length === 0) {
            return;
        }
        this.focusItem(
            boundary === "first" ? enabled[0] : enabled[enabled.length - 1],
        );
    }

    private focusItem(index: number): void {
        const button = this.itemButtons()[index]?.nativeElement;
        if (button && !button.disabled) {
            this.activeIndex.set(index);
            button.focus();
        }
    }
}
