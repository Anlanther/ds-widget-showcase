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

/** Dropdown tree selector with single or multiple selection and filtering. */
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

    /** Hierarchical node definitions. */
    readonly nodes = input<readonly DsTreeNode[]>([]);
    /** Selected node id or leaf ids; supports two-way binding and Angular forms. */
    readonly value = model<DsTreeSelectValue>(null);
    /** Expanded branch ids; supports two-way binding. */
    readonly expandedIds = model<readonly string[]>([]);
    /** Filter text; supports two-way binding. */
    readonly query = model<string>("");
    /** Controls the overlay panel; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Single node selection or checkbox leaf selection. */
    readonly multiple = input<boolean>(false);
    /** Shown when there is no selection. */
    readonly placeholder = input<string>("Select an option");
    /** Visible label and accessible name source. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error exists. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; invalidates the control and wins aria-describedby. */
    readonly error = input<string | undefined>(undefined);
    /** Fallback name for the panel list when no visible label exists. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Accessible label for the search input. */
    readonly filterLabel = input<string>("Filter");
    /** Placeholder for the search input. */
    readonly filterPlaceholder = input<string>("Search nodes");
    /** Shown when there are no nodes. */
    readonly emptyText = input<string>("No options");
    /** Shown when the filter matches nothing. */
    readonly noResultsText = input<string>("No matches");
    /** Maximum height of the panel list. */
    readonly maxHeight = input<string>("30vh");
    /** Renders the search input. */
    readonly showFilter = input<boolean>(true);
    /** Renders the checkbox tree summary for multiple selection. */
    readonly showSummary = input<boolean>(false);
    /** Shows selected and total counts on multiple-selection branches. */
    readonly showCounts = input<boolean>(true);
    /** Shows the clear button when a value is selected. */
    readonly clearable = input<boolean>(false);
    /** Accessible label for the clear button. */
    readonly clearLabel = input<string>("Clear selection");
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Marks the component read-only and blocks changes. */
    readonly readonly = input<boolean>(false);
    /** Marks the field as required and shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Applies invalid styling and aria-invalid state. */
    readonly invalid = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Base id; generated when omitted. */
    readonly id = input<string | undefined>(undefined);
    /** Panel placement; default bottom-start. */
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
