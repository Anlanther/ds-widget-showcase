import {
    Component,
    DestroyRef,
    ElementRef,
    Injector,
    TemplateRef,
    afterNextRender,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsOverlayPlacement, DsOverlayService } from "@design-system/overlays";
import { DsSize } from "@design-system/tokens";
import { DsTreeNode } from "../checkbox-tree/checkbox-tree.types";
import { DsTreeSelectPanel } from "./components/tree-select-panel/tree-select-panel";
import { DsTreeSelectTrigger } from "./components/tree-select-trigger/tree-select-trigger";
import { DsTreeSelectOverlay } from "./tree-select-overlay";
import type { DsTreeSelectValue } from "./tree-select.types";
import {
    nodeIndex,
    normalizeSelectedIds,
    normalizeWriteValue,
} from "./utils/tree-select.utils";

let nextTreeSelectId = 0;

@Component({
    selector: "ds-tree-select",
    imports: [DsTreeSelectTrigger, DsTreeSelectPanel],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsTreeSelect),
            multi: true,
        },
    ],
    templateUrl: "./tree-select.html",
    styleUrl: "./tree-select.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsTreeSelect implements ControlValueAccessor {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly injector = inject(Injector);
    private readonly overlay = new DsTreeSelectOverlay(
        inject(DsOverlayService),
    );
    private readonly triggerRef = viewChild(DsTreeSelectTrigger);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly fallbackId = `ds-tree-select-${++nextTreeSelectId}`;
    private readonly formDisabled = signal(false);
    private onChange: (value: DsTreeSelectValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    readonly nodes = input<readonly DsTreeNode[]>([]);
    readonly value = model<DsTreeSelectValue>(null);
    readonly expandedIds = model<readonly string[]>([]);
    readonly query = model<string>("");
    readonly open = model<boolean>(false);
    readonly multiple = input<boolean>(false);
    readonly placeholder = input<string>("Select an option");
    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly filterLabel = input<string>("Filter");
    readonly filterPlaceholder = input<string>("Search nodes");
    readonly emptyText = input<string>("No options");
    readonly noResultsText = input<string>("No matches");
    readonly maxHeight = input<string>("30vh");
    readonly showFilter = input<boolean>(true);
    readonly showSummary = input<boolean>(false);
    readonly showCounts = input<boolean>(true);
    readonly clearable = input<boolean>(false);
    readonly clearLabel = input<string>("Clear selection");
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly placement = input<DsOverlayPlacement>("bottom-start");

    readonly changed = output<DsTreeSelectValue>();
    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly cleared = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly triggerId = computed(
        () => this.id() ?? `${this.fallbackId}-trigger`,
    );
    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly panelId = `${this.fallbackId}-panel`;
    protected readonly searchId = `${this.fallbackId}-search`;
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly selectedIds = computed(() =>
        normalizeSelectedIds(this.value(), this.multiple()),
    );
    private readonly nodeIndex = computed(() => nodeIndex(this.nodes()));
    protected readonly hasValue = computed(() => this.selectedIds().length > 0);
    protected readonly showClear = computed(
        () =>
            this.clearable() &&
            this.hasValue() &&
            !this.isDisabled() &&
            !this.readonly(),
    );
    protected readonly displayText = computed(() => {
        const selected = this.selectedIds();
        if (this.multiple()) {
            return selected.length > 0
                ? `${selected.length} selected`
                : this.placeholder();
        }
        const first = selected[0];
        return first
            ? (this.nodeIndex().get(first)?.name ?? this.placeholder())
            : this.placeholder();
    });

    constructor() {
        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            const trigger = this.triggerRef();
            if (open && template && trigger && !this.overlay.isOpen) {
                this.openOverlay(template, trigger.hostElement);
            } else if (!open && this.overlay.isOpen) {
                this.overlay.close("programmatic");
            }
        });

        inject(DestroyRef).onDestroy(() => this.overlay.destroy());
    }

    writeValue(value: unknown): void {
        this.value.set(normalizeWriteValue(value, this.multiple()));
    }

    registerOnChange(fn: (value: DsTreeSelectValue) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected onTriggerClick(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        if (this.open()) {
            this.overlay.close("trigger");
        } else {
            this.openPanel();
        }
    }

    protected onTriggerKeydown(event: KeyboardEvent): void {
        if (this.isDisabled()) {
            return;
        }
        if (event.key === "ArrowDown" && !this.open()) {
            event.preventDefault();
            this.openPanel();
        } else if (event.key === "Escape" && this.open()) {
            event.preventDefault();
            this.overlay.close("escape");
        }
    }

    protected onTriggerFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onTriggerBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected selectSingle(node: DsTreeNode): void {
        if (this.isDisabled() || this.readonly() || node.disabled) {
            return;
        }
        this.commitValue(node.id);
        this.overlay.close("select");
        this.triggerRef()?.focus();
    }

    protected onMultiChanged(next: readonly string[]): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.commitValue(next);
    }

    protected clear(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.commitValue(this.multiple() ? [] : null);
        this.cleared.emit();
        this.triggerRef()?.focus();
    }

    private commitValue(next: DsTreeSelectValue): void {
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }

    private openPanel(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.query.set("");
        this.open.set(true);
    }

    private openOverlay(
        template: TemplateRef<unknown>,
        anchor: HTMLElement,
    ): void {
        this.overlay.open({
            template,
            anchor,
            placement: this.placement(),
            density: this.size() ?? undefined,
            onOpened: () => this.opened.emit(),
            onClosed: () => {
                if (this.open()) {
                    this.open.set(false);
                }
                this.closed.emit();
            },
        });
        afterNextRender(
            () => {
                const doc = this.host.nativeElement.ownerDocument;
                const input = doc.getElementById(this.searchId);
                if (input instanceof HTMLInputElement) {
                    input.focus();
                }
            },
            { injector: this.injector },
        );
    }
}
