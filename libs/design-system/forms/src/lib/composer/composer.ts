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

/** Chat and comment composer with send, stop, and attach controls. */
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

    /** Draft text and forms value; supports two-way binding. */
    readonly value = model<string>("");
    /** Textarea placeholder text; default Write a message. */
    readonly placeholder = input<string>("Write a message");
    /** Accessible label for the textarea; default Message. */
    readonly ariaLabel = input<string>("Message");
    /** Accessible label for the attach button. */
    readonly attachLabel = input<string>("Attach files");
    /** Label for the send button. */
    readonly sendLabel = input<string>("Send");
    /** Accessible label for the stop generating button. */
    readonly stopLabel = input<string>("Stop generating");
    /** Shows stop instead of send and preserves the draft on Enter. */
    readonly streaming = input<boolean>(false);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Marks the component read-only and blocks changes. */
    readonly readonly = input<boolean>(false);
    /** Shows the attach button. */
    readonly showAttach = input<boolean>(true);
    /** Clears the draft and calls onChange with an empty string after submit. */
    readonly clearOnSubmit = input<boolean>(true);
    /** Native maximum length. */
    readonly maxlength = input<number | undefined>(undefined);
    /** Initial textarea rows. */
    readonly rows = input<number>(1);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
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
