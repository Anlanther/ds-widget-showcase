import {
    Component,
    ElementRef,
    computed,
    effect,
    forwardRef,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

let nextCheckboxId = 0;

/** Checkbox supporting checked, indeterminate, readonly, and invalid states. */
@Component({
    selector: "ds-checkbox",
    imports: [DsIcon],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsCheckbox),
            multi: true,
        },
    ],
    templateUrl: "./checkbox.html",
    styleUrl: "./checkbox.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsCheckbox implements ControlValueAccessor {
    private readonly inputRef =
        viewChild<ElementRef<HTMLInputElement>>("checkboxEl");
    private readonly fallbackId = `ds-checkbox-${++nextCheckboxId}`;
    private readonly formDisabled = signal(false);
    private readonly formTouched = signal(false);
    private onChange: (value: boolean) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Visible label and accessible name source. */
    readonly label = input<string | undefined>(undefined);
    /** Supporting text used as aria-describedby fallback. */
    readonly description = input<string | undefined>(undefined);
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
    /** Native checkbox name. */
    readonly name = input<string | undefined>(undefined);
    /** Checkbox id; generated when omitted. */
    readonly id = input<string | undefined>(undefined);
    /** Fallback label when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Checked state; supports two-way binding and Angular forms. */
    readonly checked = model<boolean>(false);
    /** Indeterminate state; supports two-way binding. */
    readonly indeterminate = model<boolean>(false);

    readonly changed = output<boolean>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly checkboxId = computed(
        () => this.id() ?? this.fallbackId,
    );
    protected readonly descriptionId = computed(
        () => `${this.checkboxId()}-description`,
    );
    protected readonly hintId = computed(() => `${this.checkboxId()}-hint`);
    protected readonly errorId = computed(() => `${this.checkboxId()}-error`);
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
        if (this.description()) {
            return this.descriptionId();
        }
        return null;
    });

    constructor() {
        effect(() => {
            const input = this.inputRef()?.nativeElement;
            if (input) {
                input.indeterminate = this.indeterminate();
            }
        });
    }

    writeValue(value: boolean | null | undefined): void {
        this.checked.set(Boolean(value));
    }

    registerOnChange(fn: (value: boolean) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected onChange_(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (this.isDisabled() || this.readonly()) {
            input.checked = this.checked();
            return;
        }
        const next = input.checked;
        this.checked.set(next);
        if (this.indeterminate()) {
            this.indeterminate.set(false);
        }
        this.onChange(next);
        this.onTouched();
        this.formTouched.set(true);
        this.changed.emit(next);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.formTouched.set(true);
        this.blurred.emit(event);
    }
}
