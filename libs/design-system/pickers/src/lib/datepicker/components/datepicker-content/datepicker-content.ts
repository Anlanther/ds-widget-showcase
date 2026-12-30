import {
    Component,
    ElementRef,
    computed,
    inject,
    input,
    output,
    signal,
} from "@angular/core";
import { DateService, type Weekday } from "@date-service/date-service";
import { DsDatepickerPanel } from "../datepicker-panel/datepicker-panel";
import {
    DsCalendarDay,
    DsDatepickerMode,
    DsDatepickerValue,
    DsMonthView,
} from "../../datepicker.types";
import {
    buildCalendarDays,
    formatMonthYear,
    groupCalendarWeeks,
    hasDateSelection,
    initialMonthView,
    isDateDisabled,
    monthViewForIso,
    navigateMonth,
    nextRangeSelection,
    previewDateRange,
    rangeDateValue,
    selectionCandidate,
    singleDateValue,
} from "../../datepicker.utils";

@Component({
    selector: "ds-datepicker-content",
    imports: [DsDatepickerPanel],
    templateUrl: "./datepicker-content.html",
    styleUrl: "./datepicker-content.scss",
})
export class DsDatepickerContent {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

    readonly panelId = input.required<string>();
    readonly dialogLabel = input.required<string>();
    readonly previousYearLabel = input.required<string>();
    readonly previousMonthLabel = input.required<string>();
    readonly nextMonthLabel = input.required<string>();
    readonly nextYearLabel = input.required<string>();
    readonly todayLabel = input.required<string>();
    readonly clearLabel = input.required<string>();
    readonly doneLabel = input.required<string>();

    readonly mode = input.required<DsDatepickerMode>();
    readonly value = input.required<DsDatepickerValue>();
    readonly minIso = input<string | null>(null);
    readonly maxIso = input<string | null>(null);
    readonly weekStartsOn = input.required<Weekday>();
    readonly locale = input<string | undefined>(undefined);

    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly clearable = input<boolean>(false);

    readonly selected = output<DsDatepickerValue>();
    readonly cleared = output<void>();
    readonly doneRequested = output<void>();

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

    protected onNavigate(delta: number): void {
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
            this.disabled() ||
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
        if (this.disabled() || this.readonly()) {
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
        if (this.disabled() || this.readonly()) {
            return;
        }
        this.cleared.emit();
    }

    protected onDone(): void {
        this.doneRequested.emit();
    }

    private isDayDisabled(iso: string): boolean {
        return isDateDisabled(iso, this.minIso(), this.maxIso());
    }

    private selectIso(iso: string): void {
        if (this.mode() === "single") {
            this.selected.emit(iso);
            return;
        }
        const next = nextRangeSelection(this.rangeValue(), iso);
        this.selected.emit(next);
        this.hoveredIso.set(null);
    }
}
