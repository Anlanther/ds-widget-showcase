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
import { DsButton, DsIcon, DsIconButton } from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "@design-system/overlays";
import {
    DsCalendarDay,
    addDays,
    addMonths,
    buildMonthGrid,
    compareIsoDates,
    daysInMonth,
    formatDisplayDate,
    formatIsoDate,
    formatLongDate,
    formatMonthYear,
    normalizeDateInput,
    parseIsoDate,
    todayIso,
    weekdayFromIso,
    weekdayLabels,
} from "./date-utils";

export type DsDatepickerMode = "single" | "range";

export interface DsDateRange {
    readonly start: string | null;
    readonly end: string | null;
}

export type DsDatepickerValue = string | DsDateRange | null;

interface DsMonthView {
    readonly year: number;
    readonly month: number;
}

let nextDatepickerId = 0;

@Component({
    selector: "ds-datepicker",
    imports: [DsButton, DsIcon, DsIconButton],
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

    protected readonly viewMonth = signal<DsMonthView>(this.initialView());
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
    protected readonly firstWeekday = computed(() => {
        const value = Math.floor(Number(this.firstDayOfWeek()));
        return Number.isFinite(value) ? ((value % 7) + 7) % 7 : 0;
    });
    protected readonly monthLabel = computed(() =>
        formatMonthYear(
            this.viewMonth().year,
            this.viewMonth().month,
            this.locale(),
        ),
    );
    protected readonly weekdays = computed(() =>
        weekdayLabels(this.locale(), this.firstWeekday()),
    );
    protected readonly weeks = computed(() => {
        const days = buildMonthGrid(
            this.viewMonth().year,
            this.viewMonth().month,
            this.firstWeekday(),
        );
        const result: DsCalendarDay[][] = [];
        for (let index = 0; index < days.length; index += 7) {
            result.push(days.slice(index, index + 7));
        }
        return result;
    });
    protected readonly singleValue = computed<string | null>(() => {
        if (this.mode() !== "single") {
            return null;
        }
        const current = this.value();
        return typeof current === "string" ? normalizeDateInput(current) : null;
    });
    protected readonly rangeValue = computed<DsDateRange>(() => {
        if (this.mode() !== "range") {
            return { start: null, end: null };
        }
        return this.toRange(this.value()) ?? { start: null, end: null };
    });
    protected readonly hasSelection = computed(() => {
        if (this.mode() === "range") {
            const range = this.rangeValue();
            return Boolean(range.start || range.end);
        }
        return Boolean(this.singleValue());
    });
    protected readonly previewRange = computed<DsDateRange | null>(() => {
        if (this.mode() !== "range") {
            return null;
        }
        const range = this.rangeValue();
        if (range.start && range.end) {
            return compareIsoDates(range.start, range.end) <= 0
                ? range
                : { start: range.end, end: range.start };
        }
        const hovered = this.hoveredIso();
        if (range.start && hovered) {
            return compareIsoDates(range.start, hovered) <= 0
                ? { start: range.start, end: hovered }
                : { start: hovered, end: range.start };
        }
        return null;
    });
    protected readonly placeholderText = computed(
        () =>
            this.placeholder() ??
            (this.mode() === "range" ? "Select date range" : "Select date"),
    );
    protected readonly displayText = computed(() => {
        const mode = this.mode();
        if (mode === "range") {
            const range = this.rangeValue();
            if (range.start && range.end) {
                const forward = compareIsoDates(range.start, range.end) <= 0;
                const start = forward ? range.start : range.end;
                const end = forward ? range.end : range.start;
                return `${this.formatDate(start)} - ${this.formatDate(end)}`;
            }
            if (range.start) {
                return `${this.formatDate(range.start)} - ...`;
            }
            return this.placeholderText();
        }
        const single = this.singleValue();
        return single ? this.formatDate(single) : this.placeholderText();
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
        const candidate = this.selectionCandidate();
        return candidate ?? todayIso();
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
        if (this.mode() === "range") {
            this.value.set(this.toRange(value));
            return;
        }
        this.value.set(normalizeDateInput(value));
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

    protected dayTabIndex(iso: string): number {
        return iso === this.rovingIso() ? 0 : -1;
    }

    protected dayDataFocus(iso: string): string | null {
        return iso === this.rovingIso() ? "" : null;
    }

    protected isDayDisabled(iso: string): boolean {
        const min = this.minIso();
        const max = this.maxIso();
        return Boolean(
            (min && compareIsoDates(iso, min) < 0) ||
            (max && compareIsoDates(iso, max) > 0),
        );
    }

    protected isDaySelected(iso: string): boolean {
        if (this.mode() === "single") {
            return this.singleValue() === iso;
        }
        const range = this.rangeValue();
        return range.start === iso || range.end === iso;
    }

    protected isDayInRange(iso: string): boolean {
        if (this.mode() !== "range") {
            return false;
        }
        const range = this.previewRange();
        if (!range || !range.start || !range.end) {
            return false;
        }
        return (
            compareIsoDates(iso, range.start) > 0 &&
            compareIsoDates(iso, range.end) < 0
        );
    }

    protected isToday(iso: string): boolean {
        return iso === todayIso();
    }

    protected longDate(iso: string): string {
        return formatLongDate(iso, this.locale());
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

    protected moveMonth(delta: number): void {
        const current = this.viewMonth();
        const nextIso = addMonths(
            formatIsoDate(current.year, current.month, 1),
            delta,
        );
        const nextParts = nextIso ? parseIsoDate(nextIso) : null;
        if (!nextParts) {
            return;
        }
        const { year, month } = nextParts;
        this.viewMonth.set({ year, month });
        const focused = this.rovingIso();
        const parts = parseIsoDate(focused);
        const day = parts ? Math.min(parts.day, daysInMonth(year, month)) : 1;
        this.focusedIso.set(formatIsoDate(year, month, day));
    }

    protected moveYear(delta: number): void {
        this.moveMonth(delta * 12);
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
            const parts = parseIsoDate(day.iso);
            if (parts) {
                this.viewMonth.set({ year: parts.year, month: parts.month });
            }
        }
        this.focusedIso.set(day.iso);
        this.selectIso(day.iso);
    }

    protected onDayKeydown(event: KeyboardEvent, iso: string): void {
        if (!parseIsoDate(iso)) {
            return;
        }
        const weekday = weekdayFromIso(iso);
        const first = this.firstWeekday();
        let target: string | null;

        switch (event.key) {
            case "ArrowLeft":
                target = addDays(iso, -1);
                break;
            case "ArrowRight":
                target = addDays(iso, 1);
                break;
            case "ArrowUp":
                target = addDays(iso, -7);
                break;
            case "ArrowDown":
                target = addDays(iso, 7);
                break;
            case "Home":
                target = addDays(iso, -((weekday - first + 7) % 7));
                break;
            case "End":
                target = addDays(iso, (first + 6 - weekday + 7) % 7);
                break;
            case "PageUp":
                target = addMonths(iso, event.shiftKey ? -12 : -1);
                break;
            case "PageDown":
                target = addMonths(iso, event.shiftKey ? 12 : 1);
                break;
            default:
                return;
        }

        if (!target) {
            return;
        }
        event.preventDefault();
        if (this.isDayDisabled(target)) {
            return;
        }
        this.focusDate(target);
    }

    protected selectToday(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        const iso = todayIso();
        if (this.isDayDisabled(iso)) {
            return;
        }
        const parts = parseIsoDate(iso);
        if (parts) {
            this.viewMonth.set({ year: parts.year, month: parts.month });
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

    private initialView(): DsMonthView {
        const parts = parseIsoDate(todayIso());
        return {
            year: parts?.year ?? 1970,
            month: parts?.month ?? 0,
        };
    }

    private selectionCandidate(): string | null {
        if (this.mode() === "range") {
            const range = this.rangeValue();
            return range.start ?? range.end ?? null;
        }
        return this.singleValue();
    }

    private prepareForOpen(): void {
        const candidate = this.selectionCandidate() ?? todayIso();
        const parts = parseIsoDate(candidate);
        if (parts) {
            this.viewMonth.set({ year: parts.year, month: parts.month });
        }
        this.focusedIso.set(candidate);
        this.hoveredIso.set(null);
    }

    private formatDate(iso: string): string {
        return formatDisplayDate(iso, this.locale());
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

        const current = this.rangeValue();
        let next: DsDateRange;
        if (!current.start || (current.start && current.end)) {
            next = { start: iso, end: null };
        } else if (compareIsoDates(iso, current.start) < 0) {
            next = { start: iso, end: current.start };
        } else {
            next = { start: current.start, end: iso };
        }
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

    private toRange(value: unknown): DsDateRange | null {
        if (Array.isArray(value)) {
            const start = normalizeDateInput(value[0]);
            const end = normalizeDateInput(value[1]);
            return start || end ? { start, end } : null;
        }
        if (typeof value === "string") {
            const iso = normalizeDateInput(value);
            return iso ? { start: iso, end: null } : null;
        }
        if (
            value &&
            typeof value === "object" &&
            ("start" in value || "end" in value)
        ) {
            const record = value as { start?: unknown; end?: unknown };
            const start = normalizeDateInput(record.start);
            const end = normalizeDateInput(record.end);
            return start || end ? { start, end } : null;
        }
        return null;
    }

    private focusDate(iso: string): void {
        this.focusedIso.set(iso);
        const parts = parseIsoDate(iso);
        if (parts) {
            const view = this.viewMonth();
            if (view.year !== parts.year || view.month !== parts.month) {
                this.viewMonth.set({ year: parts.year, month: parts.month });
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
