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
import { DateService } from "@date-service/date-service";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "@design-system/overlays";
import { DsDatepickerPanel } from "./component/datepicker-panel/datepicker-panel";
import {
    DsCalendarDay,
    DsDatepickerMode,
    DsDatepickerValue,
    DsMonthView,
} from "./datepicker.types";
import {
    buildCalendarDays,
    formatDisplayDate,
    formatMonthYear,
    formatRangeDisplay,
    groupCalendarWeeks,
    hasDateSelection,
    initialMonthView,
    isDateDisabled,
    monthViewForIso,
    navigateMonth,
    nextRangeSelection,
    normalizeDateInput,
    normalizeDatepickerValue,
    normalizeWeekStartsOn,
    previewDateRange,
    rangeDateValue,
    selectionCandidate,
    singleDateValue,
} from "./datepicker.utils";

export type {
    DsDatepickerMode,
    DsDatepickerValue,
    DsDateRange,
} from "./datepicker.types";

let nextDatepickerId = 0;

@Component({
    selector: "ds-datepicker",
    imports: [DsDatepickerPanel, DsIcon],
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
    private readonly controlRef =
        viewChild<ElementRef<HTMLDivElement>>("controlEl");
    private readonly triggerRef =
        viewChild<ElementRef<HTMLButtonElement>>("triggerEl");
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

    protected readonly viewMonth = signal<DsMonthView>(initialMonthView());
    protected readonly focusedIso = signal<string | null>(null);
    protected readonly hoveredIso = signal<string | null>(null);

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
    protected readonly monthLabel = computed(() =>
        formatMonthYear(
            this.viewMonth().year,
            this.viewMonth().month,
            this.locale(),
        ),
    );
    protected readonly weekdays = computed(() =>
        DateService.weekdayLabels({
            locale: this.locale(),
            weekStartsOn: this.weekStartsOn(),
        }),
    );
    protected readonly weeks = computed(() =>
        groupCalendarWeeks(
            buildCalendarDays(
                this.viewMonth().year,
                this.viewMonth().month,
                this.weekStartsOn(),
            ),
        ),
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
    protected readonly previewRange = computed(() =>
        previewDateRange(this.mode(), this.rangeValue(), this.hoveredIso()),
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
    protected readonly rovingIso = computed(() => {
        const focused = this.focusedIso();
        if (focused) {
            return focused;
        }
        const candidate = selectionCandidate(
            this.mode(),
            this.singleValue(),
            this.rangeValue(),
        );
        return candidate ?? DateService.todayISO();
    });

    constructor() {
        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            const control = this.controlRef()?.nativeElement;
            if (open && template && control && !this.overlayRef) {
                this.prepareForOpen();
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

    protected onTriggerKeydown(event: KeyboardEvent): void {
        if (this.isDisabled()) {
            return;
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!this.open()) {
                this.open.set(true);
            }
        }
    }

    protected onNavigate(delta: number): void {
        const next = navigateMonth(this.viewMonth(), delta, this.rovingIso());
        if (!next) {
            return;
        }
        this.viewMonth.set(next.view);
        this.focusedIso.set(next.focusedIso);
    }

    protected onDayFocus(iso: string): void {
        this.focusedIso.set(iso);
    }

    protected onDayHover(iso: string): void {
        if (this.mode() !== "range") {
            return;
        }
        const range = this.rangeValue();
        if (range.start && !range.end) {
            this.hoveredIso.set(iso);
        }
    }

    protected onDayClick(day: DsCalendarDay): void {
        if (
            this.isDisabled() ||
            this.readonly() ||
            this.isDayDisabled(day.iso)
        ) {
            return;
        }
        if (!day.inMonth) {
            const view = monthViewForIso(day.iso);
            if (view) {
                this.viewMonth.set(view);
            }
        }
        this.focusedIso.set(day.iso);
        this.selectIso(day.iso);
    }

    protected onDayNavigate(iso: string): void {
        this.focusedIso.set(iso);
        const view = monthViewForIso(iso);
        if (view) {
            const current = this.viewMonth();
            if (current.year !== view.year || current.month !== view.month) {
                this.viewMonth.set(view);
            }
        }
        window.setTimeout(() => {
            const button =
                this.overlayRef?.element.querySelector<HTMLButtonElement>(
                    `[data-date="${iso}"]`,
                );
            button?.focus();
        }, 0);
    }

    protected selectToday(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        const iso = DateService.todayISO();
        if (this.isDayDisabled(iso)) {
            return;
        }
        const view = monthViewForIso(iso);
        if (view) {
            this.viewMonth.set(view);
        }
        this.focusedIso.set(iso);
        this.selectIso(iso);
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
        this.hoveredIso.set(null);
        this.focusedIso.set(null);
        this.closeOverlay("clear");
        this.triggerRef()?.nativeElement.focus();
    }

    protected onDone(): void {
        this.closeOverlay("done");
        this.triggerRef()?.nativeElement.focus();
    }

    protected clear(event: MouseEvent): void {
        event.stopPropagation();
        this.clearInternal();
    }

    protected onBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    private isDayDisabled(iso: string): boolean {
        return isDateDisabled(iso, this.minIso(), this.maxIso());
    }

    private prepareForOpen(): void {
        const candidate =
            selectionCandidate(
                this.mode(),
                this.singleValue(),
                this.rangeValue(),
            ) ?? DateService.todayISO();
        const view = monthViewForIso(candidate);
        if (view) {
            this.viewMonth.set(view);
        }
        this.focusedIso.set(candidate);
        this.hoveredIso.set(null);
    }

    private selectIso(iso: string): void {
        if (this.mode() === "single") {
            this.commit(iso);
            if (this.closeOnSelect()) {
                this.closeOverlay("select");
                this.triggerRef()?.nativeElement.focus();
            }
            return;
        }

        const next = nextRangeSelection(this.rangeValue(), iso);
        this.commit(next);
        this.hoveredIso.set(null);
        if (next.end && this.closeOnSelect()) {
            this.closeOverlay("select");
            this.triggerRef()?.nativeElement.focus();
        }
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
