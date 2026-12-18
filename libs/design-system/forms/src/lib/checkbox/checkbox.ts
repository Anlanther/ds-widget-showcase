import {
    ChangeDetectionStrategy,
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

@Component({
    selector: "ds-checkbox",
    changeDetection: ChangeDetectionStrategy.OnPush,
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

    readonly label = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly name = input<string | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly checked = model<boolean>(false);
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
