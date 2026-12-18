import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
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
import { DsIcon, DsSpinner } from "@design-system/ui";
import {
    DsOverlayPlacement,
    DsOverlayRef,
    DsOverlayService,
} from "@design-system/overlays";

export interface DsAutocompleteOption {
    readonly value: string;
    readonly label: string;
    readonly description?: string;
    readonly icon?: string;
    readonly disabled?: boolean;
}

let nextAutocompleteId = 0;

@Component({
    selector: "ds-autocomplete",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon, DsSpinner],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsAutocomplete),
            multi: true,
        },
    ],
    templateUrl: "./autocomplete.html",
    styleUrl: "./autocomplete.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsAutocomplete implements ControlValueAccessor {
    private readonly overlayService = inject(DsOverlayService);
    private readonly fallbackId = `ds-autocomplete-${++nextAutocompleteId}`;
    private readonly controlRef =
        viewChild<ElementRef<HTMLDivElement>>("controlEl");
    private readonly inputRef =
        viewChild<ElementRef<HTMLInputElement>>("inputEl");
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly formDisabled = signal(false);
    private readonly selectedOption = signal<DsAutocompleteOption | null>(null);
    private onChange: (value: string) => void = () => undefined;
    private onTouched: () => void = () => undefined;
    private overlayRef: DsOverlayRef | null = null;

    readonly options = input<readonly DsAutocompleteOption[]>([]);
    readonly value = model<string>("");
    readonly open = model<boolean>(false);
    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly placeholder = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly clearable = input<boolean>(false);
    readonly loading = input<boolean>(false);
    readonly loadingLabel = input<string>("Loading suggestions");
    readonly minLength = input<number>(0);
    readonly noResultsText = input<string>("No matches");
    readonly autoActiveFirstOption = input<boolean>(true);
    readonly prefixIcon = input<string | undefined>(undefined);
    readonly name = input<string | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly placement = input<DsOverlayPlacement>("bottom-start");
    readonly clearLabel = input<string>("Clear input");

    readonly changed = output<string>();
    readonly search = output<string>();
    readonly optionSelected = output<DsAutocompleteOption>();
    readonly cleared = output<void>();
    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly activeIndex = signal(-1);
    protected readonly inputId = computed(
        () => this.id() ?? `${this.fallbackId}-input`,
    );
    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly panelId = `${this.fallbackId}-panel`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly displayText = computed(
        () => this.selectedOption()?.label ?? this.value(),
    );
    protected readonly filterTerm = computed(() => {
        const selected = this.selectedOption();
        if (selected && selected.value === this.value()) {
            return "";
        }
        return this.value().trim().toLowerCase();
    });
    protected readonly filteredOptions = computed(() => {
        const options = this.options();
        const term = this.filterTerm();
        if (!term) {
            return options;
        }
        return options.filter(
            (option) =>
                option.label.toLowerCase().includes(term) ||
                option.value.toLowerCase().includes(term),
        );
    });
    protected readonly activeOptionId = computed(() => {
        const index = this.activeIndex();
        return this.open() && index >= 0 ? this.optionId(index) : null;
    });
    protected readonly describedBy = computed(() => {
        if (this.error()) {
            return this.errorId;
        }
        if (this.hint()) {
            return this.hintId;
        }
        return null;
    });
    protected readonly showClear = computed(
        () =>
            this.clearable() &&
            this.value().length > 0 &&
            !this.isDisabled() &&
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

        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            const control = this.controlRef()?.nativeElement;
            if (open && template && control && !this.overlayRef) {
                this.openOverlay(template, control);
            } else if (!open && this.overlayRef) {
                this.overlayRef.close("programmatic");
            }
        });

        inject(DestroyRef).onDestroy(() => {
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    writeValue(value: string | null | undefined): void {
        const next = value ?? "";
        this.value.set(next);
        this.selectedOption.set(
            this.options().find((option) => option.value === next) ?? null,
        );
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

    protected optionId(index: number): string {
        return `${this.fallbackId}-option-${index}`;
    }

    protected onInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (this.isDisabled() || this.readonly()) {
            input.value = this.displayText();
            return;
        }
        const next = input.value;
        this.selectedOption.set(null);
        this.value.set(next);
        this.onChange(next);
        this.changed.emit(next);
        this.search.emit(next);
        this.resetActive();
        if (this.shouldOpen()) {
            if (!this.open()) {
                this.openPanel();
            }
        } else if (this.open()) {
            this.closeOverlay("input");
        }
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
        if (!this.isDisabled() && !this.readonly() && this.shouldOpen()) {
            this.openPanel();
        }
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onInputClick(): void {
        if (
            !this.isDisabled() &&
            !this.readonly() &&
            !this.open() &&
            this.shouldOpen()
        ) {
            this.openPanel();
        }
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (this.isDisabled()) {
            return;
        }
        switch (event.key) {
            case "ArrowDown": {
                event.preventDefault();
                if (this.open()) {
                    this.moveActive(1);
                } else {
                    this.openPanel();
                }
                return;
            }
            case "ArrowUp": {
                event.preventDefault();
                if (this.open()) {
                    this.moveActive(-1);
                } else {
                    this.openPanel();
                }
                return;
            }
            case "Home": {
                if (this.open()) {
                    event.preventDefault();
                    this.focusBoundary("first");
                }
                return;
            }
            case "End": {
                if (this.open()) {
                    event.preventDefault();
                    this.focusBoundary("last");
                }
                return;
            }
            case "Enter": {
                if (this.open()) {
                    const option = this.filteredOptions()[this.activeIndex()];
                    if (option) {
                        event.preventDefault();
                        this.selectOption(option);
                    }
                }
                return;
            }
            case "Tab": {
                if (this.open()) {
                    this.closeOverlay("blur");
                }
                return;
            }
            default:
                return;
        }
    }

    protected onOptionPointerEnter(
        index: number,
        option: DsAutocompleteOption,
    ): void {
        if (!option.disabled) {
            this.activeIndex.set(index);
        }
    }

    protected selectOption(option: DsAutocompleteOption): void {
        if (option.disabled || this.isDisabled() || this.readonly()) {
            return;
        }
        this.selectedOption.set(option);
        this.value.set(option.value);
        this.onChange(option.value);
        this.onTouched();
        this.changed.emit(option.value);
        this.optionSelected.emit(option);
        this.closeOverlay("select");
        this.inputRef()?.nativeElement.focus();
    }

    protected clear(event: MouseEvent): void {
        event.stopPropagation();
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.selectedOption.set(null);
        this.value.set("");
        this.onChange("");
        this.onTouched();
        this.changed.emit("");
        this.cleared.emit();
        this.closeOverlay("clear");
        this.resetActive();
        this.inputRef()?.nativeElement.focus();
    }

    private shouldOpen(): boolean {
        if (this.filterTerm().length < this.minLength()) {
            return false;
        }
        return (
            this.loading() ||
            this.filteredOptions().length > 0 ||
            this.options().length > 0
        );
    }

    private openPanel(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        if (this.filterTerm().length < this.minLength()) {
            return;
        }
        this.resetActive();
        this.open.set(true);
    }

    private resetActive(): void {
        this.activeIndex.set(
            this.autoActiveFirstOption() ? this.firstEnabledIndex() : -1,
        );
    }

    private openOverlay(
        template: TemplateRef<unknown>,
        control: HTMLElement,
    ): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            anchor: control,
            placement: this.placement(),
            matchAnchorWidth: true,
            modal: false,
            interactive: true,
            lockScroll: false,
            trapFocus: false,
            focusOnOpen: false,
            restoreFocus: false,
            closeOnEscape: true,
            closeOnOutsidePointer: true,
            density: this.size() ?? undefined,
            onClose: () => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.overlayRef = null;
                if (this.open()) {
                    this.open.set(false);
                }
                this.closed.emit();
            },
        });
        this.overlayRef = ref;
        this.opened.emit();
    }

    private closeOverlay(reason: string): void {
        this.overlayRef?.close(reason);
    }

    private firstEnabledIndex(): number {
        return this.filteredOptions().findIndex((option) => !option.disabled);
    }

    private lastEnabledIndex(): number {
        const options = this.filteredOptions();
        for (let i = options.length - 1; i >= 0; i -= 1) {
            if (!options[i].disabled) {
                return i;
            }
        }
        return -1;
    }

    private enabledIndexes(): number[] {
        return this.filteredOptions()
            .map((option, index) => (option.disabled ? -1 : index))
            .filter((index) => index >= 0);
    }

    private moveActive(delta: number): void {
        const enabled = this.enabledIndexes();
        if (enabled.length === 0) {
            return;
        }
        const current = enabled.indexOf(this.activeIndex());
        const start = current >= 0 ? current : delta > 0 ? -1 : 0;
        const next = (start + delta + enabled.length) % enabled.length;
        this.activeIndex.set(enabled[next]);
    }

    private focusBoundary(boundary: "first" | "last"): void {
        const index =
            boundary === "first"
                ? this.firstEnabledIndex()
                : this.lastEnabledIndex();
        if (index >= 0) {
            this.activeIndex.set(index);
        }
    }
}
