import {
    Component,
    computed,
    forwardRef,
    input,
    model,
    output,
    signal,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

export interface DsButtonToggleOption {
    readonly value: string;
    readonly label: string;
    readonly icon?: string;
    readonly disabled?: boolean;
    readonly ariaLabel?: string;
    readonly testId?: string;
}

export type DsButtonToggleSelectionMode = "single" | "multiple";
export type DsButtonToggleValue = string | readonly string[] | null;

let nextButtonToggleId = 0;

/** Group of selectable buttons for single or multiple selection. */
@Component({
    selector: "ds-button-toggle-group",
    imports: [DsIcon],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsButtonToggleGroup),
            multi: true,
        },
    ],
    templateUrl: "./button-toggle.html",
    styleUrl: "./button-toggle.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsButtonToggleGroup implements ControlValueAccessor {
    private readonly fallbackId = `ds-button-toggle-${++nextButtonToggleId}`;
    private readonly formDisabled = signal(false);
    private onChange: (value: DsButtonToggleValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Button toggle option definitions. */
    readonly options = input<readonly DsButtonToggleOption[]>([]);
    /** Selected value or values; supports two-way binding and Angular forms. */
    readonly value = model<DsButtonToggleValue>(null);
    /** Single or multiple selection mode. */
    readonly selectionMode = input<DsButtonToggleSelectionMode>("single");
    /** In single mode, whether clicking the selected option clears the value. */
    readonly allowDeselect = input<boolean>(true);
    /** Visible label and group label; shows an asterisk when required. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; marks the control invalid and takes aria-describedby precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Fallback label on the group when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Horizontal or vertical option layout. */
    readonly orientation = input<"horizontal" | "vertical">("horizontal");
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
    /** Exposes data-full-width when true. */
    readonly fullWidth = input<boolean>(false);

    readonly changed = output<DsButtonToggleValue>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly isMultiple = computed(
        () => this.selectionMode() === "multiple",
    );
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly describedBy = computed(() => {
        if (this.error()) {
            return this.errorId;
        }
        if (this.hint()) {
            return this.hintId;
        }
        return null;
    });

    writeValue(value: unknown): void {
        if (Array.isArray(value)) {
            this.value.set([...value] as string[]);
        } else if (typeof value === "string") {
            this.value.set(value);
        } else {
            this.value.set(null);
        }
    }

    registerOnChange(fn: (value: DsButtonToggleValue) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected isOptionDisabled(option: DsButtonToggleOption): boolean {
        return this.isDisabled() || Boolean(option.disabled);
    }

    protected isSelected(value: string): boolean {
        const current = this.value();
        if (Array.isArray(current)) {
            return current.includes(value);
        }
        return current === value;
    }

    protected onClick(option: DsButtonToggleOption): void {
        if (this.isOptionDisabled(option) || this.readonly()) {
            return;
        }

        let next: DsButtonToggleValue;
        if (this.isMultiple()) {
            const current = Array.isArray(this.value())
                ? [...(this.value() as readonly string[])]
                : [];
            const index = current.indexOf(option.value);
            if (index >= 0) {
                current.splice(index, 1);
            } else {
                current.push(option.value);
            }
            next = current;
        } else if (this.value() === option.value) {
            if (!this.allowDeselect()) {
                return;
            }
            next = null;
        } else {
            next = option.value;
        }

        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }
}
