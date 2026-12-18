import {
    ChangeDetectionStrategy,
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

@Component({
    selector: "ds-input",
    changeDetection: ChangeDetectionStrategy.OnPush,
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

    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly placeholder = input<string | undefined>(undefined);
    readonly type = input<DsInputType>("text");
    readonly name = input<string | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly autocomplete = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly clearable = input<boolean>(false);
    readonly prefixIcon = input<string | undefined>(undefined);
    readonly suffixIcon = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly maxlength = input<number | undefined>(undefined);
    readonly minlength = input<number | undefined>(undefined);
    readonly min = input<string | number | undefined>(undefined);
    readonly max = input<string | number | undefined>(undefined);
    readonly step = input<string | number | undefined>(undefined);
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
