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
import { DsIconButton } from "@design-system/ui";

@Component({
    selector: "ds-composer",
    imports: [DsIconButton],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsComposer),
            multi: true,
        },
    ],
    templateUrl: "./composer.html",
    styleUrl: "./composer.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-streaming]": "streaming() ? 'true' : null",
        "[attr.data-disabled]": "isDisabled() ? 'true' : null",
    },
})
export class DsComposer implements ControlValueAccessor {
    private readonly textareaRef =
        viewChild<ElementRef<HTMLTextAreaElement>>("textareaEl");
    private readonly formDisabled = signal(false);
    private onChange: (value: string) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    readonly value = model<string>("");
    readonly placeholder = input<string>("Write a message");
    readonly ariaLabel = input<string>("Message");
    readonly attachLabel = input<string>("Attach files");
    readonly sendLabel = input<string>("Send");
    readonly stopLabel = input<string>("Stop generating");
    readonly streaming = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly showAttach = input<boolean>(true);
    readonly clearOnSubmit = input<boolean>(true);
    readonly maxlength = input<number | undefined>(undefined);
    readonly rows = input<number>(1);
    readonly size = input<DsSize | undefined>(undefined);

    readonly submitted = output<string>();
    readonly stopped = output<void>();
    readonly attachRequested = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly canSubmit = computed(
        () =>
            !this.isDisabled() &&
            !this.readonly() &&
            this.value().trim().length > 0,
    );

    constructor() {
        effect(() => {
            this.value();
            this.resize();
        });
    }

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
        const target = event.target as HTMLTextAreaElement;
        this.value.set(target.value);
        this.onChange(target.value);
        this.resize();
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
            return;
        }
        event.preventDefault();
        if (this.streaming()) {
            return;
        }
        this.submit();
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected submit(): void {
        if (!this.canSubmit() || this.streaming()) {
            return;
        }
        const text = this.value().trim();
        this.submitted.emit(text);
        this.onTouched();
        if (this.clearOnSubmit()) {
            this.value.set("");
            this.onChange("");
            this.resize();
        }
    }

    protected stop(): void {
        this.stopped.emit();
    }

    protected requestAttach(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.attachRequested.emit();
    }

    private resize(): void {
        const element = this.textareaRef()?.nativeElement;
        if (!element) {
            return;
        }
        element.style.height = "auto";
        element.style.height = `${element.scrollHeight}px`;
    }
}
