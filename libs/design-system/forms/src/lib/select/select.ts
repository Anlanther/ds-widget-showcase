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
import { DsIcon } from "@design-system/ui";
import {
    DsOverlayPlacement,
    DsOverlayRef,
    DsOverlayService,
} from "@design-system/overlays";

export interface DsSelectOption {
    readonly value: string;
    readonly label: string;
    readonly description?: string;
    readonly icon?: string;
    readonly disabled?: boolean;
}

export type DsSelectValue = string | readonly string[] | null;

let nextSelectId = 0;

@Component({
    selector: "ds-select",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsSelect),
            multi: true,
        },
    ],
    templateUrl: "./select.html",
    styleUrl: "./select.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsSelect implements ControlValueAccessor {
    private readonly overlayService = inject(DsOverlayService);
    private readonly fallbackId = `ds-select-${++nextSelectId}`;
    private readonly controlRef =
        viewChild<ElementRef<HTMLDivElement>>("controlEl");
    private readonly triggerRef =
        viewChild<ElementRef<HTMLButtonElement>>("triggerEl");
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly formDisabled = signal(false);
    private onChange: (value: DsSelectValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;
    private overlayRef: DsOverlayRef | null = null;
    private typeaheadBuffer = "";
    private typeaheadTimer: ReturnType<typeof setTimeout> | null = null;

    readonly options = input<readonly DsSelectOption[]>([]);
    readonly value = model<DsSelectValue>(null);
    readonly open = model<boolean>(false);
    readonly multiple = input<boolean>(false);
    readonly closeOnSelect = input<boolean | undefined>(undefined);
    readonly placeholder = input<string>("Select an option");
    readonly emptyText = input<string>("No options");
    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly clearable = input<boolean>(false);
    readonly name = input<string | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly placement = input<DsOverlayPlacement>("bottom-start");
    readonly clearLabel = input<string>("Clear selection");

    readonly changed = output<DsSelectValue>();
    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly cleared = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly activeIndex = signal(-1);
    protected readonly inputId = computed(
        () => this.id() ?? `${this.fallbackId}-trigger`,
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
    protected readonly selectedValues = computed<readonly string[]>(() => {
        const current = this.value();
        if (Array.isArray(current)) {
            return current;
        }
        if (typeof current === "string" && current.length > 0) {
            return [current];
        }
        return [];
    });
    protected readonly selectedOptions = computed(() => {
        const values = this.selectedValues();
        return this.options().filter((option) => values.includes(option.value));
    });
    protected readonly hasValue = computed(
        () => this.selectedOptions().length > 0,
    );
    protected readonly displayText = computed(() => {
        const selected = this.selectedOptions();
        if (selected.length === 0) {
            return this.placeholder();
        }
        return selected.map((option) => option.label).join(", ");
    });
    protected readonly selectedIcon = computed(() => {
        const selected = this.selectedOptions();
        return selected.length === 1 ? selected[0].icon : undefined;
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

    constructor() {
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
            this.clearTypeaheadTimer();
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    writeValue(value: unknown): void {
        if (Array.isArray(value)) {
            this.value.set([...value] as string[]);
        } else if (typeof value === "string") {
            this.value.set(value);
        } else {
            this.value.set(null);
        }
    }

    registerOnChange(fn: (value: DsSelectValue) => void): void {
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

    protected isSelected(value: string): boolean {
        return this.selectedValues().includes(value);
    }

    protected onTriggerClick(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        if (this.open()) {
            this.closeOverlay("trigger");
        } else {
            this.openPanel();
        }
    }

    protected onTriggerKeydown(event: KeyboardEvent): void {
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
            case "Enter":
            case " ": {
                event.preventDefault();
                if (!this.open()) {
                    this.openPanel();
                    return;
                }
                const option = this.options()[this.activeIndex()];
                if (option) {
                    this.selectOption(option);
                }
                return;
            }
            case "Tab": {
                if (this.open()) {
                    this.closeOverlay("blur");
                }
                return;
            }
            default: {
                if (
                    event.key.length === 1 &&
                    !event.ctrlKey &&
                    !event.metaKey &&
                    !event.altKey
                ) {
                    this.typeahead(event.key);
                }
            }
        }
    }

    protected onOptionPointerEnter(
        index: number,
        option: DsSelectOption,
    ): void {
        if (!option.disabled) {
            this.activeIndex.set(index);
        }
    }

    protected selectOption(option: DsSelectOption): void {
        if (option.disabled || this.isDisabled() || this.readonly()) {
            return;
        }
        let next: DsSelectValue;
        if (this.multiple()) {
            const current = [...this.selectedValues()];
            const index = current.indexOf(option.value);
            if (index >= 0) {
                current.splice(index, 1);
            } else {
                current.push(option.value);
            }
            next = current;
        } else {
            next = option.value;
        }

        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);

        const shouldClose = this.closeOnSelect() ?? !this.multiple();
        if (shouldClose) {
            this.closeOverlay("select");
            this.triggerRef()?.nativeElement.focus();
        }
    }

    protected clear(event: MouseEvent): void {
        event.stopPropagation();
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        const next: DsSelectValue = this.multiple() ? [] : null;
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
        this.cleared.emit();
        this.triggerRef()?.nativeElement.focus();
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    private openPanel(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.activeIndex.set(this.initialActiveIndex());
        this.open.set(true);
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

    private initialActiveIndex(): number {
        const options = this.options();
        const selectedIndex = options.findIndex(
            (option) => !option.disabled && this.isSelected(option.value),
        );
        if (selectedIndex >= 0) {
            return selectedIndex;
        }
        return this.firstEnabledIndex();
    }

    private firstEnabledIndex(): number {
        return this.options().findIndex((option) => !option.disabled);
    }

    private lastEnabledIndex(): number {
        const options = this.options();
        for (let i = options.length - 1; i >= 0; i -= 1) {
            if (!options[i].disabled) {
                return i;
            }
        }
        return -1;
    }

    private enabledIndexes(): number[] {
        return this.options()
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

    private typeahead(character: string): void {
        if (this.readonly()) {
            return;
        }
        this.typeaheadBuffer += character.toLowerCase();
        this.clearTypeaheadTimer();
        this.typeaheadTimer = setTimeout(() => {
            this.typeaheadBuffer = "";
            this.typeaheadTimer = null;
        }, 500);

        if (!this.open()) {
            this.open.set(true);
        }

        const options = this.options();
        const start = this.activeIndex() >= 0 ? this.activeIndex() + 1 : 0;
        const ordered = [...options.slice(start), ...options.slice(0, start)];
        const match = ordered.find(
            (option) =>
                !option.disabled &&
                option.label.toLowerCase().startsWith(this.typeaheadBuffer),
        );
        if (match) {
            const index = options.indexOf(match);
            this.activeIndex.set(index);
        }
    }

    private clearTypeaheadTimer(): void {
        if (this.typeaheadTimer !== null) {
            clearTimeout(this.typeaheadTimer);
            this.typeaheadTimer = null;
        }
    }
}
