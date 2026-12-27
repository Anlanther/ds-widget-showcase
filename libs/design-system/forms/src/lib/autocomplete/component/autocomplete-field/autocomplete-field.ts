import {
    Component,
    ElementRef,
    computed,
    effect,
    input,
    output,
    viewChild,
} from "@angular/core";
import { DsIcon } from "@design-system/ui";
import type { DsAutocompleteBoundary } from "../../autocomplete.types";

@Component({
    selector: "ds-autocomplete-field",
    imports: [DsIcon],
    templateUrl: "./autocomplete-field.html",
    styleUrl: "./autocomplete-field.scss",
})
export class DsAutocompleteField {
    private readonly controlRef =
        viewChild<ElementRef<HTMLDivElement>>("controlEl");
    private readonly inputRef =
        viewChild<ElementRef<HTMLInputElement>>("inputEl");

    readonly inputId = input.required<string>();
    readonly labelId = input.required<string>();
    readonly panelId = input.required<string>();
    readonly hintId = input.required<string>();
    readonly errorId = input.required<string>();
    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly placeholder = input<string | undefined>(undefined);
    readonly value = input.required<string>();
    readonly displayText = input.required<string>();
    readonly prefixIcon = input<string | undefined>(undefined);
    readonly name = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly clearLabel = input<string>("Clear input");
    readonly activeOptionId = input<string | null>(null);
    readonly open = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly clearable = input<boolean>(false);

    readonly valueChanged = output<string>();
    readonly navigate = output<number>();
    readonly boundaryRequested = output<DsAutocompleteBoundary>();
    readonly enterPressed = output<void>();
    readonly tabPressed = output<void>();
    readonly inputClicked = output<void>();
    readonly clearRequested = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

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
    protected readonly showClear = computed(
        () =>
            this.clearable() &&
            this.value().length > 0 &&
            !this.disabled() &&
            !this.readonly(),
    );

    constructor() {
        effect(() => {
            const input = this.inputRef()?.nativeElement;
            const text = this.displayText();
            if (input && input.value !== text) {
                input.value = text;
            }
        });
    }

    controlElement(): HTMLElement | null {
        return this.controlRef()?.nativeElement ?? null;
    }

    focusInput(): void {
        this.inputRef()?.nativeElement.focus();
    }

    protected onInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (this.disabled() || this.readonly()) {
            input.value = this.displayText();
            return;
        }
        this.valueChanged.emit(input.value);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.blurred.emit(event);
    }

    protected onInputClick(): void {
        if (!this.disabled() && !this.readonly()) {
            this.inputClicked.emit();
        }
    }

    protected clear(event: MouseEvent): void {
        event.stopPropagation();
        if (this.disabled() || this.readonly()) {
            return;
        }
        this.clearRequested.emit();
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (this.disabled()) {
            return;
        }
        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                this.navigate.emit(1);
                return;
            case "ArrowUp":
                event.preventDefault();
                this.navigate.emit(-1);
                return;
            case "Home":
                if (this.open()) {
                    event.preventDefault();
                    this.boundaryRequested.emit("first");
                }
                return;
            case "End":
                if (this.open()) {
                    event.preventDefault();
                    this.boundaryRequested.emit("last");
                }
                return;
            case "Enter":
                if (this.open() && this.activeOptionId()) {
                    event.preventDefault();
                    this.enterPressed.emit();
                }
                return;
            case "Tab":
                if (this.open()) {
                    this.tabPressed.emit();
                }
                return;
            default:
                return;
        }
    }
}
