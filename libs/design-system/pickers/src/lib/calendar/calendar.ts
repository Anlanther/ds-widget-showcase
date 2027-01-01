import {
    Component,
    ElementRef,
    computed,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DateService } from "@date-service/date-service";
import { DsSize } from "@design-system/tokens";
import { DsButton, DsIconButton } from "@design-system/ui";
import { DsDatepickerCalendar } from "../datepicker/components/datepicker-calendar/datepicker-calendar";
import {
    DsCalendarDay,
    DsDatepickerMode,
    DsDatepickerValue,
    DsMonthView,
} from "../datepicker/datepicker.types";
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
} from "../datepicker/utils/datepicker.utils";

/** Inline calendar for single date and date range selection. */
@Component({
    selector: "ds-calendar",
    imports: [DsButton, DsDatepickerCalendar, DsIconButton],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsCalendar),
            multi: true,
        },
    ],
    templateUrl: "./calendar.html",
    styleUrl: "./calendar.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsCalendar implements ControlValueAccessor {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly formDisabled = signal(false);
    private onChange: (value: DsDatepickerValue) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    /** Selected date or date range; supports two-way binding and Angular forms. */
    readonly value = model<DsDatepickerValue>(null);
    /** Single date or date range selection mode. */
    readonly mode = input<DsDatepickerMode>("single");
    /** Minimum selectable ISO date. */
    readonly min = input<string | undefined>(undefined);
    /** Maximum selectable ISO date. */
    readonly max = input<string | undefined>(undefined);
    /** Day index from 0 through 6 used to order weekday columns. */
    readonly firstDayOfWeek = input<number>(0);
    /** Locale used for localized labels. */
    readonly locale = input<string | undefined>(undefined);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Marks the component read-only and blocks changes. */
    readonly readonly = input<boolean>(false);
    /** Marks the field as required and shows a visual asterisk. */
    readonly required = input<boolean>(false);
    /** Applies invalid styling and aria-invalid state. */
    readonly invalid = input<boolean>(false);
    /** Renders the clear footer action when a selection exists. */
    readonly clearable = input<boolean>(true);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Grid accessible label; default Calendar. */
    readonly ariaLabel = input<string>("Calendar");
    /** Label for the Today action. */
    readonly todayLabel = input<string>("Today");
    /** Label for the clear footer action. */
    readonly clearLabel = input<string>("Clear date");
    /** Accessible label for the previous year button. */
    readonly previousYearLabel = input<string>("Previous year");
    /** Accessible label for the previous month button. */
    readonly previousMonthLabel = input<string>("Previous month");
    /** Accessible label for the next month button. */
    readonly nextMonthLabel = input<string>("Next month");
    /** Accessible label for the next year button. */
    readonly nextYearLabel = input<string>("Next year");

    readonly changed = output<DsDatepickerValue>();
    readonly cleared = output<void>();

    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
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

    private readonly initialCandidate = computed(
        () =>
            selectionCandidate(
                this.mode(),
                this.singleValue(),
                this.rangeValue(),
            ) ?? DateService.todayISO(),
    );
    private readonly viewOverride = signal<DsMonthView | null>(null);
    private readonly focusOverride = signal<string | null>(null);
    protected readonly viewMonth = computed(
        () =>
            this.viewOverride() ??
            monthViewForIso(this.initialCandidate()) ??
            initialMonthView(),
    );
    protected readonly focusedIso = computed(
        () => this.focusOverride() ?? this.initialCandidate(),
    );
    protected readonly hoveredIso = signal<string | null>(null);
    protected readonly rovingIso = this.focusedIso;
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
    protected readonly previewRange = computed(() =>
        previewDateRange(this.mode(), this.rangeValue(), this.hoveredIso()),
    );
    protected readonly selectionText = computed(() => {
        if (this.mode() === "range") {
            return (
                formatRangeDisplay(this.rangeValue(), this.locale()) ||
                "No date range selected"
            );
        }
        const single = this.singleValue();
        return single
            ? formatDisplayDate(single, this.locale())
            : "No date selected";
    });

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

    protected onNavigate(delta: number): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        const next = navigateMonth(this.viewMonth(), delta, this.rovingIso());
        if (!next) {
            return;
        }
        this.viewOverride.set(next.view);
        this.focusOverride.set(next.focusedIso);
    }

    protected onDayFocus(iso: string): void {
        this.focusOverride.set(iso);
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
                this.viewOverride.set(view);
            }
        }
        this.focusOverride.set(day.iso);
        this.selectIso(day.iso);
    }

    protected onDayNavigate(iso: string): void {
        this.focusOverride.set(iso);
        const view = monthViewForIso(iso);
        if (view) {
            const current = this.viewMonth();
            if (current.year !== view.year || current.month !== view.month) {
                this.viewOverride.set(view);
            }
        }
        window.setTimeout(() => {
            const button =
                this.host.nativeElement.querySelector<HTMLButtonElement>(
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
            this.viewOverride.set(view);
        }
        this.focusOverride.set(iso);
        this.selectIso(iso);
    }

    protected onClear(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.commit(null);
        this.cleared.emit();
    }

    private isDayDisabled(iso: string): boolean {
        return isDateDisabled(iso, this.minIso(), this.maxIso());
    }

    private selectIso(iso: string): void {
        if (this.mode() === "single") {
            this.commit(iso);
            return;
        }
        const next = nextRangeSelection(this.rangeValue(), iso);
        this.commit(next);
        this.hoveredIso.set(null);
    }

    private commit(next: DsDatepickerValue): void {
        this.value.set(next);
        this.onChange(next);
        this.onTouched();
        this.changed.emit(next);
    }
}
