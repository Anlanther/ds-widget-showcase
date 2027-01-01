import {
    Component,
    DestroyRef,
    Directive,
    ElementRef,
    TemplateRef,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import {
    DsButtonVariant,
    DsIcon,
    DsIconButton,
    DsIconButtonShape,
    DsSwitchIndicator,
} from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "../overlay/overlay";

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
    readonly checked?: boolean;
    readonly closeOnSelect?: boolean;
}

/** Marks projected content as non-interactive menu header content. */
@Directive({
    selector: "[dsMenuHeader]",
})
export class DsMenuHeader {}

let nextMenuId = 0;

/** Icon-button trigger and portaled menu panel with selection and toggle items. */
@Component({
    selector: "ds-menu",
    imports: [DsIconButton, DsIcon, DsSwitchIndicator],
    templateUrl: "./menu.html",
    styleUrl: "./menu.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsMenu {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly overlayService = inject(DsOverlayService);
    private readonly trigger = viewChild(DsIconButton);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly fallbackId = `ds-menu-${++nextMenuId}`;
    private overlayRef: DsOverlayRef | null = null;

    /** Menu item definitions. */
    readonly items = input<readonly DsMenuItem[]>([]);
    /** Optional menu heading rendered with role presentation. */
    readonly heading = input<string | undefined>(undefined);
    /** Preferred menu placement. */
    readonly placement = input<DsMenuPlacement>("bottom-end");
    /** Selection mode; single uses menuitemradio semantics. */
    readonly selectionMode = input<DsMenuSelectionMode>("none");
    /** Closes after a non-disabled item is selected unless the item overrides it. */
    readonly closeOnSelect = input<boolean>(true);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label applied to the menu panel. */
    readonly ariaLabel = input<string>("Menu");
    /** Optional CSS min-width applied through the menu min width custom property. */
    readonly minWidth = input<string | undefined>(undefined);
    /** Icon name rendered on the trigger button; default more-horizontal. */
    readonly triggerIcon = input<string>("more-horizontal");
    /** Accessible label for the trigger button. */
    readonly triggerLabel = input<string>("Open menu");
    /** Button variant of the trigger. */
    readonly triggerVariant = input<DsButtonVariant>("ghost");
    /** Shape of the trigger icon button. */
    readonly triggerShape = input<DsIconButtonShape>("circle");
    /** Optional badge passed to the trigger. */
    readonly triggerBadge = input<string | number | undefined>(undefined);
    /** Open state; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Selected item id; supports two-way binding. */
    readonly selectedId = model<string | null>(null);

    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly itemSelect = output<DsMenuItem>();

    protected readonly panelId = `${this.fallbackId}-panel`;
    protected readonly activeIndex = signal(0);
    protected readonly header = contentChild(DsMenuHeader);
    protected readonly isCheckable = computed(
        () => this.selectionMode() === "single",
    );

    constructor() {
        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            if (open && template && !this.overlayRef) {
                this.showOverlay(template);
            } else if (!open && this.overlayRef) {
                this.overlayRef.close("programmatic");
            }
        });

        inject(DestroyRef).onDestroy(() => {
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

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
        this.overlayRef?.close("programmatic");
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
        if (item.closeOnSelect ?? this.closeOnSelect()) {
            this.close(true);
        }
    }

    protected itemRole(
        item: DsMenuItem,
    ): "menuitem" | "menuitemradio" | "menuitemcheckbox" {
        if (this.isCheckable()) {
            return "menuitemradio";
        }
        return item.checked === undefined ? "menuitem" : "menuitemcheckbox";
    }

    protected itemChecked(item: DsMenuItem): boolean | null {
        if (this.isCheckable()) {
            return item.id === this.selectedId();
        }
        return item.checked ?? null;
    }

    protected itemHasSwitch(item: DsMenuItem): boolean {
        return !this.isCheckable() && item.checked !== undefined;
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
    }

    private showOverlay(template: TemplateRef<unknown>): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            anchor: this.host.nativeElement,
            placement: this.placement(),
            modal: false,
            interactive: true,
            lockScroll: false,
            trapFocus: false,
            focusOnOpen: false,
            restoreFocus: false,
            closeOnEscape: false,
            closeOnOutsidePointer: true,
            density: this.size() ?? undefined,
            onClose: () => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.overlayRef = null;
                if (this.open()) {
                    this.open.set(false);
                    this.closed.emit();
                }
            },
        });
        this.overlayRef = ref;
        setTimeout(() => {
            if (this.open()) {
                this.focusItem(this.activeIndex());
            }
        }, 0);
    }

    private itemButtons(): HTMLButtonElement[] {
        const element = this.overlayRef?.element;
        if (!element) {
            return [];
        }
        return Array.from(
            element.querySelectorAll<HTMLButtonElement>(".ds-menu__item"),
        );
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
        const button = this.itemButtons()[index];
        if (button && !button.disabled) {
            this.activeIndex.set(index);
            button.focus();
        }
    }
}
