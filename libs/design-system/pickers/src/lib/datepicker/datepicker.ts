import {
    Component,
    DestroyRef,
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
import { DsOverlayRef, DsOverlayService } from "@design-system/overlays";
import { DsDatepickerContent } from "./components/datepicker-content/datepicker-content";
import { DsDatepickerTrigger } from "./components/datepicker-trigger/datepicker-trigger";
import { DsDatepickerMode, DsDatepickerValue } from "./datepicker.types";
import {
    formatDisplayDate,
    formatRangeDisplay,
    hasDateSelection,
    normalizeDateInput,
    normalizeDatepickerValue,
    normalizeWeekStartsOn,
    rangeDateValue,
    singleDateValue,
} from "./utils/datepicker.utils";

export type {
    DsDatepickerMode,
    DsDatepickerValue,
    DsDateRange,
} from "./datepicker.types";

let nextDatepickerId = 0;

@Component({
    selector: "ds-datepicker",
    imports: [DsDatepickerContent, DsDatepickerTrigger],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsDatepicker),
            multi: true,
        },
    ],
    templateUrl: "./datepicker.html",
    styleUrl: "./datepicker.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsDatepicker implements ControlValueAccessor {
    private readonly overlayService = inject(DsOverlayService);
    private readonly fallbackId = `ds-datepicker-${++nextDatepickerId}`;
    private readonly trigger = viewChild(DsDatepickerTrigger);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly formDisabled = signal(false);
    private onChange: (value: DsDatepickerValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;
    private overlayRef: DsOverlayRef | null = null;

    readonly value = model<DsDatepickerValue>(null);
    readonly open = model<boolean>(false);
    readonly mode = input<DsDatepickerMode>("single");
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
    readonly name = input<string | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly min = input<string | undefined>(undefined);
    readonly max = input<string | undefined>(undefined);
    readonly firstDayOfWeek = input<number>(0);
    readonly locale = input<string | undefined>(undefined);
    readonly closeOnSelect = input<boolean>(true);
    readonly dialogLabel = input<string>("Choose date");
    readonly clearLabel = input<string>("Clear date");
    readonly todayLabel = input<string>("Today");
    readonly doneLabel = input<string>("Done");
    readonly previousYearLabel = input<string>("Previous year");
    readonly previousMonthLabel = input<string>("Previous month");
    readonly nextMonthLabel = input<string>("Next month");
    readonly nextYearLabel = input<string>("Next year");

    readonly changed = output<DsDatepickerValue>();
    readonly cleared = output<void>();
    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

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
    protected readonly minIso = computed(
        () => normalizeDateInput(this.min()) ?? null,
    );
    protected readonly maxIso = computed(
        () => normalizeDateInput(this.max()) ?? null,
    );
    protected readonly weekStartsOn = computed(() =>
        normalizeWeekStartsOn(this.firstDayOfWeek()),
    );
    protected readonly singleValue = computed(() =>
        singleDateValue(this.mode(), this.value()),
    );
    protected readonly rangeValue = computed(() =>
        rangeDateValue(this.mode(), this.value()),
    );
    protected readonly hasSelection = computed(() =>
        hasDateSelection(this.mode(), this.singleValue(), this.rangeValue()),
    );
    protected readonly placeholderText = computed(
        () =>
            this.placeholder() ??
            (this.mode() === "range" ? "Select date range" : "Select date"),
    );
    protected readonly displayText = computed(() => {
        if (this.mode() === "range") {
            return (
                formatRangeDisplay(this.rangeValue(), this.locale()) ||
                this.placeholderText()
            );
        }
        const single = this.singleValue();
        return single
            ? formatDisplayDate(single, this.locale())
            : this.placeholderText();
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
            this.hasSelection() &&
            !this.isDisabled() &&
            !this.readonly(),
    );

    constructor() {
        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            const control = this.trigger()?.anchorElement() ?? null;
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

    writeValue(value: unknown): void {
        this.value.set(normalizeDatepickerValue(value, this.mode()));
    }

    registerOnChange(fn: (value: DsDatepickerValue) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected onTriggerClick(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        if (this.open()) {
            this.closeOverlay("trigger");
        } else {
            this.open.set(true);
        }
    }

    protected onOpenRequested(): void {
        if (!this.open()) {
            this.open.set(true);
        }
    }

    protected onValueSelected(next: DsDatepickerValue): void {
        this.commit(next);
        const selectionComplete =
            this.mode() === "single" ||
            (next !== null && typeof next === "object" && Boolean(next.end));
        if (selectionComplete && this.closeOnSelect()) {
            this.closeOverlay("select");
            this.trigger()?.focusTrigger();
        }
    }

    protected clearInternal(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.value.set(null);
        this.onChange(null);
        this.onTouched();
        this.changed.emit(null);
        this.cleared.emit();
        this.closeOverlay("clear");
        this.trigger()?.focusTrigger();
    }

    protected onDone(): void {
        this.closeOverlay("done");
        this.trigger()?.focusTrigger();
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    private commit(next: DsDatepickerValue): void {
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }

    private openOverlay(
        template: TemplateRef<unknown>,
        control: HTMLElement,
    ): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            anchor: control,
            placement: "bottom-start",
            matchAnchorWidth: true,
            modal: false,
            interactive: true,
            lockScroll: false,
            trapFocus: true,
            focusOnOpen: true,
            restoreFocus: true,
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
}
