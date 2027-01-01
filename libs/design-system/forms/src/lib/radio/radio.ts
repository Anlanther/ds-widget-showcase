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

export interface DsRadioOption {
    readonly value: string;
    readonly label: string;
    readonly description?: string;
    readonly disabled?: boolean;
}

export type DsRadioOrientation = "vertical" | "horizontal";

let nextRadioGroupId = 0;

/** Accessible radio group fieldset for selecting one option. */
@Component({
    selector: "ds-radio-group",
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsRadioGroup),
            multi: true,
        },
    ],
    templateUrl: "./radio.html",
    styleUrl: "./radio.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsRadioGroup implements ControlValueAccessor {
    private readonly fallbackId = `ds-radio-group-${++nextRadioGroupId}`;
    private readonly formDisabled = signal(false);
    private onChange: (value: string | null) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Radio option definitions. */
    readonly options = input<readonly DsRadioOption[]>([]);
    /** Selected option value; supports two-way binding and Angular forms. */
    readonly value = model<string | null>(null);
    /** Fieldset legend and visible label; shows an asterisk when required. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; marks the control invalid and takes aria-describedby precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Radio group name, falling back to id and then a generated id. */
    readonly name = input<string | undefined>(undefined);
    /** Used for the label id and as a fallback group name. */
    readonly id = input<string | undefined>(undefined);
    /** Fallback label on the radiogroup when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Vertical or horizontal radio layout. */
    readonly orientation = input<DsRadioOrientation>("vertical");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Marks the component read-only and blocks changes. */
    readonly readonly = input<boolean>(false);
    /** Sets native required on radios and shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Applies invalid styling and aria-invalid state. */
    readonly invalid = input<boolean>(false);

    readonly changed = output<string | null>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly groupName = computed(
        () => this.name() ?? this.id() ?? this.fallbackId,
    );
    protected readonly labelId = computed(
        () => `${this.id() ?? this.fallbackId}-label`,
    );
    protected readonly hintId = computed(() => `${this.fallbackId}-hint`);
    protected readonly errorId = computed(() => `${this.fallbackId}-error`);
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly describedBy = computed(() => {
        if (this.error()) {
            return this.errorId();
        }
        if (this.hint()) {
            return this.hintId();
        }
        return null;
    });

    writeValue(value: string | null | undefined): void {
        this.value.set(value ?? null);
    }

    registerOnChange(fn: (value: string | null) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected isOptionDisabled(option: DsRadioOption): boolean {
        return this.isDisabled() || Boolean(option.disabled);
    }

    protected onOptionChange(event: Event, option: DsRadioOption): void {
        const input = event.target as HTMLInputElement;
        if (this.isDisabled() || this.readonly() || option.disabled) {
            input.checked = this.value() === option.value;
            return;
        }
        this.value.set(option.value);
        this.onChange(option.value);
        this.onTouched();
        this.changed.emit(option.value);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }
}
