import {
    Component,
    ElementRef,
    computed,
    forwardRef,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsSize } from '@design-system/tokens';
import { DsIcon } from '@design-system/ui';

export type DsInputType =
    "text" | "email" | "password" | "search" | "number" | "url" | "tel";

let nextInputId = 0;

/** Single-line text and numeric input with label, hint, error, and clear support. */
@Component({
    selector: "ds-input",
    imports: [DsIcon],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsInput),
            multi: true,
        },
    ],
    templateUrl: './input.html',
    styleUrl: './input.scss',
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsInput implements ControlValueAccessor {
    private readonly inputRef =
        viewChild<ElementRef<HTMLInputElement>>("inputEl");
    private readonly fallbackId = `ds-input-${++nextInputId}`;
    private readonly formDisabled = signal(false);
    private onChange: (value: string) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Visible label; shows an asterisk when required. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; sets aria-invalid and takes aria-describedby precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Native placeholder text. */
    readonly placeholder = input<string | undefined>(undefined);
    /** Input type. */
    readonly type = input<DsInputType>("text");
    /** Native input name. */
    readonly name = input<string | undefined>(undefined);
    /** Input id; generated when omitted. */
    readonly id = input<string | undefined>(undefined);
    /** Native autocomplete attribute. */
    readonly autocomplete = input<string | undefined>(undefined);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Marks the component read-only and blocks changes. */
    readonly readonly = input<boolean>(false);
    /** Marks the field as required and shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Shows a clear button when non-empty, enabled, and writable. */
    readonly clearable = input<boolean>(false);
    /** Icon name shown before the text. */
    readonly prefixIcon = input<string | undefined>(undefined);
    /** Icon name shown after the text. */
    readonly suffixIcon = input<string | undefined>(undefined);
    /** Fallback accessible label when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Native input maximum length. */
    readonly maxlength = input<number | undefined>(undefined);
    /** Native input minimum length. */
    readonly minlength = input<number | undefined>(undefined);
    /** Native minimum value. */
    readonly min = input<string | number | undefined>(undefined);
    /** Native maximum value. */
    readonly max = input<string | number | undefined>(undefined);
    /** Native step value. */
    readonly step = input<string | number | undefined>(undefined);
    /** Input value; supports two-way binding and Angular forms. */
    readonly value = model<string>("");

    readonly cleared = output<void>();
    readonly submitted = output<string>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly inputId = computed(() => this.id() ?? this.fallbackId);
    protected readonly hintId = computed(() => `${this.inputId()}-hint`);
    protected readonly errorId = computed(() => `${this.inputId()}-error`);
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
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
        this.value.set(value ?? "");
    }

    registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected onInput(event: Event): void {
        const target = event.target as HTMLInputElement;
        this.value.set(target.value);
        this.onChange(target.value);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onEnter(event: Event): void {
        event.preventDefault();
        this.submitted.emit(this.value());
    }

    protected clear(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.value.set("");
        this.onChange("");
        this.onTouched();
        this.cleared.emit();
        this.inputRef()?.nativeElement.focus();
    }
}
