import {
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
import { DsOverlayPlacement, DsOverlayService } from "@design-system/overlays";
import { DsAutocompleteField } from "./components/autocomplete-field/autocomplete-field";
import { DsAutocompletePanel } from "./components/autocomplete-panel/autocomplete-panel";
import { DsAutocompleteOverlay } from "./autocomplete-overlay";
import type {
    DsAutocompleteBoundary,
    DsAutocompleteOption,
} from "./autocomplete.types";
import {
    autocompleteFilterTerm,
    boundaryOptionIndex,
    filterAutocompleteOptions,
    initialActiveIndex,
    nextActiveIndex,
    shouldShowAutocompletePanel,
} from "./utils/autocomplete.utils";

export type { DsAutocompleteOption } from "./autocomplete.types";

let nextAutocompleteId = 0;

/** Text input with filtered suggestions and keyboard navigation. */
@Component({
    selector: "ds-autocomplete",
    imports: [DsAutocompleteField, DsAutocompletePanel],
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
    private readonly overlay: DsAutocompleteOverlay;
    private readonly fallbackId = `ds-autocomplete-${++nextAutocompleteId}`;
    private readonly fieldRef = viewChild(DsAutocompleteField);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly formDisabled = signal(false);
    private readonly selectedOption = signal<DsAutocompleteOption | null>(null);
    private onChange: (value: string) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Autocomplete option definitions. */
    readonly options = input<readonly DsAutocompleteOption[]>([]);
    /** Input value; supports two-way binding and Angular forms. */
    readonly value = model<string>("");
    /** Controls the overlay panel; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Visible label; shows an asterisk when required. */
    readonly label = input<string | undefined>(undefined);
    /** Helper text; linked with aria-describedby when no error is present. */
    readonly hint = input<string | undefined>(undefined);
    /** Error text; marks the control invalid and takes aria-describedby precedence. */
    readonly error = input<string | undefined>(undefined);
    /** Native placeholder text. */
    readonly placeholder = input<string | undefined>(undefined);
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
    /** Shows a clear button when the value is non-empty, enabled, and not read-only. */
    readonly clearable = input<boolean>(false);
    /** Shows a loading status with DsSpinner in the panel instead of options. */
    readonly loading = input<boolean>(false);
    /** Status text and spinner label while loading. */
    readonly loadingLabel = input<string>("Loading suggestions");
    /** Minimum filter term length required before opening. */
    readonly minLength = input<number>(0);
    /** Shown when filtered options are empty and not loading. */
    readonly noResultsText = input<string>("No matches");
    /** Activates the first enabled filtered option after input or opening. */
    readonly autoActiveFirstOption = input<boolean>(true);
    /** Icon name before the input. */
    readonly prefixIcon = input<string | undefined>(undefined);
    /** Native input name. */
    readonly name = input<string | undefined>(undefined);
    /** Input id; generated when omitted. */
    readonly id = input<string | undefined>(undefined);
    /** Fallback label on the input and panel when no visible label exists. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Preferred panel placement; default bottom-start. */
    readonly placement = input<DsOverlayPlacement>("bottom-start");
    /** Accessible label for the clear button. */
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
    protected readonly displayText = computed(
        () => this.selectedOption()?.label ?? this.value(),
    );
    protected readonly filterTerm = computed(() =>
        autocompleteFilterTerm(this.value(), this.selectedOption()),
    );
    protected readonly filteredOptions = computed(() =>
        filterAutocompleteOptions(this.options(), this.filterTerm()),
    );
    protected readonly optionId = (index: number): string =>
        `${this.fallbackId}-option-${index}`;
    protected readonly activeOptionId = computed(() => {
        const index = this.activeIndex();
        return this.open() && index >= 0 ? this.optionId(index) : null;
    });

    constructor() {
        this.overlay = new DsAutocompleteOverlay(inject(DsOverlayService));

        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            const control = this.fieldRef()?.controlElement() ?? null;
            if (open && template && control && !this.overlay.active) {
                const opened = this.overlay.open(template, control, {
                    placement: this.placement(),
                    size: this.size() ?? undefined,
                    onClosed: () => {
                        if (this.open()) {
                            this.open.set(false);
                        }
                        this.closed.emit();
                    },
                });
                if (opened) {
                    this.opened.emit();
                }
            } else if (!open) {
                this.overlay.close("programmatic");
            }
        });

        inject(DestroyRef).onDestroy(() => this.overlay.destroy());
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

    protected onValueChanged(next: string): void {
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
            this.overlay.close("input");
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

    protected onInputClicked(): void {
        if (!this.open() && this.shouldOpen()) {
            this.openPanel();
        }
    }

    protected onNavigate(delta: number): void {
        if (!this.open()) {
            this.openPanel();
            return;
        }
        this.activeIndex.set(
            nextActiveIndex(this.filteredOptions(), this.activeIndex(), delta),
        );
    }

    protected onBoundary(boundary: DsAutocompleteBoundary): void {
        const index = boundaryOptionIndex(this.filteredOptions(), boundary);
        if (index >= 0) {
            this.activeIndex.set(index);
        }
    }

    protected onEnter(): void {
        const option = this.filteredOptions()[this.activeIndex()];
        if (option) {
            this.selectOption(option);
        }
    }

    protected onTab(): void {
        this.overlay.close("blur");
    }

    protected onOptionHovered(index: number): void {
        this.activeIndex.set(index);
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
        this.overlay.close("select");
        this.fieldRef()?.focusInput();
    }

    protected clear(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.selectedOption.set(null);
        this.value.set("");
        this.onChange("");
        this.onTouched();
        this.changed.emit("");
        this.cleared.emit();
        this.overlay.close("clear");
        this.resetActive();
        this.fieldRef()?.focusInput();
    }

    private shouldOpen(): boolean {
        return shouldShowAutocompletePanel({
            termLength: this.filterTerm().length,
            minLength: this.minLength(),
            loading: this.loading(),
            visibleCount: this.filteredOptions().length,
            totalCount: this.options().length,
        });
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
        const options = this.filteredOptions();
        this.activeIndex.set(
            initialActiveIndex(options, this.autoActiveFirstOption()),
        );
    }
}
