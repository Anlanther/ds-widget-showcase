import {
    Component,
    DestroyRef,
    TemplateRef,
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
import { DsSize } from "@design-system/tokens";
import { DsOverlayPlacement, DsOverlayService } from "@design-system/overlays";
import { DsSelectPanel } from "./components/select-panel/select-panel";
import { DsSelectTrigger } from "./components/select-trigger/select-trigger";
import { DsSelectOverlay } from "./select-overlay";
import type { DsSelectOption, DsSelectValue } from "./select.types";
import { DsSelectTypeahead } from "./select-typeahead";
import {
    boundaryActiveIndex,
    clearedSelectionValue,
    initialActiveIndex,
    moveActiveIndex,
    nextSelectionValue,
    normalizeSelectValue,
    resolveSelectKeyAction,
    runSelectKeyAction,
    selectDisplayText,
    selectOptionId,
    selectSelectedIcon,
    selectedSelectOptions,
    selectedSelectValues,
} from "./utils/select.utils";

export type { DsSelectOption, DsSelectValue } from "./select.types";

let nextSelectId = 0;

/** Combobox trigger with a portaled listbox panel for single or multiple selection. */
@Component({
    selector: "ds-select",
    imports: [DsSelectPanel, DsSelectTrigger],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsSelect),
            multi: true,
        },
    ],
    templateUrl: "./select.html",
    styleUrl: "./select.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsSelect implements ControlValueAccessor {
    private readonly overlay = new DsSelectOverlay(inject(DsOverlayService));
    private readonly typeahead = new DsSelectTypeahead();
    private readonly fallbackId = `ds-select-${++nextSelectId}`;
    private readonly triggerRef = viewChild(DsSelectTrigger);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly formDisabled = signal(false);
    private onChange: (value: DsSelectValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Select option definitions. */
    readonly options = input<readonly DsSelectOption[]>([]);
    /** Selected value or values; supports two-way binding and Angular forms. */
    readonly value = model<DsSelectValue>(null);
    /** Controls the overlay panel; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Allows toggling multiple values in an array. */
    readonly multiple = input<boolean>(false);
    /** Effective default is closeOnSelect or not multiple. */
    readonly closeOnSelect = input<boolean | undefined>(undefined);
    /** Shown when nothing is selected. */
    readonly placeholder = input<string>("Select an option");
    /** Shown when options are empty. */
    readonly emptyText = input<string>("No options");
    /** Visible label; shows an asterisk when required. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; marks the control invalid and takes aria-describedby precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Marks the component read-only and blocks changes. */
    readonly readonly = input<boolean>(false);
    /** Marks the field as required and shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Applies invalid styling and aria-invalid state. */
    readonly invalid = input<boolean>(false);
    /** Shows a clear button when a value is selected, enabled, and not read-only. */
    readonly clearable = input<boolean>(false);
    /** Bound as the name attribute on the trigger button. */
    readonly name = input<string | undefined>(undefined);
    /** Trigger id; generated when omitted. */
    readonly id = input<string | undefined>(undefined);
    /** Fallback label on the trigger and panel when no visible label exists. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Preferred panel placement; default bottom-start. */
    readonly placement = input<DsOverlayPlacement>("bottom-start");
    /** Accessible label for the clear button. */
    readonly clearLabel = input<string>("Clear selection");

    readonly changed = output<DsSelectValue>();
    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly cleared = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly activeIndex = signal(-1);
    protected readonly inputId = computed(
        () => this.id() ?? `${this.fallbackId}-trigger`,
    );
    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly panelId = `${this.fallbackId}-panel`;
    protected readonly optionIdPrefix = this.fallbackId;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly selection = computed(() => {
        const values = selectedSelectValues(this.value());
        const selected = selectedSelectOptions(this.options(), values);
        return {
            values,
            hasValue: selected.length > 0,
            showClear:
                this.clearable() &&
                selected.length > 0 &&
                !this.isDisabled() &&
                !this.readonly(),
            displayText: selectDisplayText(selected, this.placeholder()),
            icon: selectSelectedIcon(selected),
        };
    });
    protected readonly activeOptionId = computed(() => {
        const index = this.activeIndex();
        return this.open() && index >= 0
            ? selectOptionId(this.optionIdPrefix, index)
            : null;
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

        inject(DestroyRef).onDestroy(() => {
            this.typeahead.destroy();
            this.overlay.destroy();
        });
    }

    writeValue(value: unknown): void {
        this.value.set(normalizeSelectValue(value));
    }

    registerOnChange(fn: (value: DsSelectValue) => void): void {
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
        const action = resolveSelectKeyAction(event, this.open());
        if (!action) {
            return;
        }
        if (action.type !== "typeahead" && action.type !== "close") {
            event.preventDefault();
        }
        runSelectKeyAction(action, {
            open: () => this.openPanel(),
            close: () => this.overlay.close("blur"),
            move: (delta) =>
                this.activeIndex.set(
                    moveActiveIndex(this.options(), this.activeIndex(), delta),
                ),
            boundary: (boundary) => {
                const index = boundaryActiveIndex(this.options(), boundary);
                if (index >= 0) {
                    this.activeIndex.set(index);
                }
            },
            select: () => {
                const option = this.options()[this.activeIndex()];
                if (option) {
                    this.selectOption(option);
                }
            },
            typeahead: (character) => this.startTypeahead(character),
        });
    }

    protected onOptionHover(index: number): void {
        this.activeIndex.set(index);
    }

    protected selectOption(option: DsSelectOption): void {
        if (option.disabled || this.isDisabled() || this.readonly()) {
            return;
        }
        const next = nextSelectionValue(this.value(), option, this.multiple());
        this.commitValue(next);

        const shouldClose = this.closeOnSelect() ?? !this.multiple();
        if (shouldClose) {
            this.overlay.close("select");
            this.triggerRef()?.focus();
        }
    }

    protected clear(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.commitValue(clearedSelectionValue(this.multiple()));
        this.cleared.emit();
        this.triggerRef()?.focus();
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    private commitValue(next: DsSelectValue): void {
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }

    private openPanel(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.activeIndex.set(
            initialActiveIndex(this.options(), this.selection().values),
        );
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
    }

    private startTypeahead(character: string): void {
        if (this.readonly()) {
            return;
        }
        this.open.set(true);
        this.activeIndex.set(
            this.typeahead.match(this.options(), character, this.activeIndex()),
        );
    }
}
