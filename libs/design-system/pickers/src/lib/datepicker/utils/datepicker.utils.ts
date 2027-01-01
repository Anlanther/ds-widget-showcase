import { DateService, type Weekday } from "@date-service/date-service";
import {
    DsCalendarDay,
    DsDatepickerMode,
    DsDatepickerValue,
    DsDateRange,
    DsMonthView,
} from "../datepicker.types";

const UTC = "UTC";

interface OrderedRange {
    readonly start: string;
    readonly end: string;
}

export interface DsMonthNavigation {
    readonly view: DsMonthView;
    readonly focusedIso: string;
}

function isoFromDate(dt: ReturnType<typeof DateService.today>): string | null {
    return DateService.toISODate(dt, { zone: UTC });
}

function orderRange(start: string, end: string): OrderedRange {
    return DateService.compare(start, end) <= 0
        ? { start, end }
        : { start: end, end: start };
}

export function normalizeWeekStartsOn(value: number): Weekday {
    const normalized = Math.floor(Number(value));
    const day = Number.isFinite(normalized) ? ((normalized % 7) + 7) % 7 : 0;
    return (day === 0 ? 7 : day) as Weekday;
}

export function initialMonthView(): DsMonthView {
    const today = DateService.today();
    if (!today.isValid) {
        return { year: 1970, month: 1 };
    }
    return { year: today.year, month: today.month };
}

export function monthViewForIso(iso: string | null): DsMonthView | null {
    if (!iso) {
        return null;
    }
    const date = DateService.parseISODate(iso, { zone: UTC });
    return date.isValid ? { year: date.year, month: date.month } : null;
}

export function buildCalendarDays(
    year: number,
    month: number,
    weekStartsOn: Weekday,
): DsCalendarDay[] {
    return DateService.monthGrid(
        DateService.fromParts(year, month, 1, { zone: UTC }),
        { zone: UTC, weekStartsOn },
    ).map(({ date, inMonth }) => ({
        iso: DateService.toISODate(date, { zone: UTC }) ?? "",
        day: date.day,
        inMonth,
    }));
}

export function groupCalendarWeeks(
    days: readonly DsCalendarDay[],
): DsCalendarDay[][] {
    const weeks: DsCalendarDay[][] = [];
    for (let index = 0; index < days.length; index += 7) {
        weeks.push(days.slice(index, index + 7));
    }
    return weeks;
}

export function normalizeDateInput(value: unknown): string | null {
    if (typeof value === "string") {
        const date = DateService.parseISODate(value, { zone: UTC });
        return date.isValid ? DateService.toISODate(date, { zone: UTC }) : null;
    }
    if (value instanceof Date) {
        return DateService.toISODate(DateService.parse(value));
    }
    return null;
}

export function normalizeDateRange(value: unknown): DsDateRange | null {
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

export function normalizeDatepickerValue(
    value: unknown,
    mode: DsDatepickerMode,
): DsDatepickerValue {
    if (mode === "range") {
        return normalizeDateRange(value);
    }
    return normalizeDateInput(value);
}

export function singleDateValue(
    mode: DsDatepickerMode,
    value: DsDatepickerValue,
): string | null {
    if (mode !== "single") {
        return null;
    }
    return typeof value === "string" ? normalizeDateInput(value) : null;
}

export function rangeDateValue(
    mode: DsDatepickerMode,
    value: DsDatepickerValue,
): DsDateRange {
    if (mode !== "range") {
        return { start: null, end: null };
    }
    return normalizeDateRange(value) ?? { start: null, end: null };
}

export function hasDateSelection(
    mode: DsDatepickerMode,
    single: string | null,
    range: DsDateRange,
): boolean {
    if (mode === "range") {
        return Boolean(range.start || range.end);
    }
    return Boolean(single);
}

export function previewDateRange(
    mode: DsDatepickerMode,
    range: DsDateRange,
    hovered: string | null,
): DsDateRange | null {
    if (mode !== "range") {
        return null;
    }
    if (range.start && range.end) {
        return orderRange(range.start, range.end);
    }
    if (range.start && hovered) {
        return orderRange(range.start, hovered);
    }
    return null;
}

export function formatDisplayDate(
    iso: string,
    locale: string | undefined,
): string {
    const date = DateService.parseISODate(iso, { zone: UTC });
    if (!date.isValid) {
        return iso;
    }
    return DateService.toLocaleString(
        date,
        { year: "numeric", month: "short", day: "numeric" },
        { locale },
    );
}

export function formatLongDate(
    iso: string,
    locale: string | undefined,
): string {
    const date = DateService.parseISODate(iso, { zone: UTC });
    if (!date.isValid) {
        return iso;
    }
    return DateService.toLocaleString(
        date,
        {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        },
        { locale },
    );
}

export function formatMonthYear(
    year: number,
    month: number,
    locale: string | undefined,
): string {
    const date = DateService.fromParts(year, month, 1, { zone: UTC });
    if (!date.isValid) {
        return "";
    }
    return DateService.toLocaleString(
        date,
        { month: "long", year: "numeric" },
        { locale },
    );
}

export function formatRangeDisplay(
    range: DsDateRange,
    locale: string | undefined,
): string {
    if (range.start && range.end) {
        const ordered = orderRange(range.start, range.end);
        return `${formatDisplayDate(ordered.start, locale)} - ${formatDisplayDate(ordered.end, locale)}`;
    }
    if (range.start) {
        return `${formatDisplayDate(range.start, locale)} - ...`;
    }
    return "";
}

export function selectionCandidate(
    mode: DsDatepickerMode,
    single: string | null,
    range: DsDateRange,
): string | null {
    if (mode === "range") {
        return range.start ?? range.end ?? null;
    }
    return single;
}

export function isDateDisabled(
    iso: string,
    minIso: string | null,
    maxIso: string | null,
): boolean {
    return Boolean(
        (minIso && DateService.compare(iso, minIso) < 0) ||
        (maxIso && DateService.compare(iso, maxIso) > 0),
    );
}

export function isDateSelected(
    mode: DsDatepickerMode,
    single: string | null,
    range: DsDateRange,
    iso: string,
): boolean {
    if (mode === "single") {
        return single === iso;
    }
    return range.start === iso || range.end === iso;
}

export function isDateInPreviewRange(
    range: DsDateRange | null,
    iso: string,
): boolean {
    if (!range?.start || !range.end) {
        return false;
    }
    return (
        DateService.compare(iso, range.start) > 0 &&
        DateService.compare(iso, range.end) < 0
    );
}

export function resolveDateNavigationTarget(
    event: KeyboardEvent,
    iso: string,
    weekStartsOn: Weekday,
): string | null {
    const date = DateService.parseISODate(iso, { zone: UTC });
    if (!date.isValid) {
        return null;
    }
    const weekOptions = { zone: UTC, weekStartsOn };

    switch (event.key) {
        case "ArrowLeft":
            return isoFromDate(DateService.addDays(date, -1, { zone: UTC }));
        case "ArrowRight":
            return isoFromDate(DateService.addDays(date, 1, { zone: UTC }));
        case "ArrowUp":
            return isoFromDate(DateService.addDays(date, -7, { zone: UTC }));
        case "ArrowDown":
            return isoFromDate(DateService.addDays(date, 7, { zone: UTC }));
        case "Home":
            return isoFromDate(DateService.startOfWeek(date, weekOptions));
        case "End":
            return isoFromDate(DateService.endOfWeek(date, weekOptions));
        case "PageUp":
            return isoFromDate(
                DateService.addMonths(date, event.shiftKey ? -12 : -1, {
                    zone: UTC,
                }),
            );
        case "PageDown":
            return isoFromDate(
                DateService.addMonths(date, event.shiftKey ? 12 : 1, {
                    zone: UTC,
                }),
            );
        default:
            return null;
    }
}

export function nextRangeSelection(
    current: DsDateRange,
    iso: string,
): DsDateRange {
    if (!current.start || (current.start && current.end)) {
        return { start: iso, end: null };
    }
    if (DateService.compare(iso, current.start) < 0) {
        return { start: iso, end: current.start };
    }
    return { start: current.start, end: iso };
}

export function navigateMonth(
    current: DsMonthView,
    delta: number,
    focusedIso: string,
): DsMonthNavigation | null {
    const currentStart = DateService.fromParts(current.year, current.month, 1, {
        zone: UTC,
    });
    const nextMonth = DateService.addMonths(currentStart, delta, { zone: UTC });
    if (!nextMonth.isValid) {
        return null;
    }
    const focused = DateService.parseISODate(focusedIso, { zone: UTC });
    const day = focused.isValid
        ? Math.min(
              focused.day,
              DateService.daysInMonth(nextMonth, { zone: UTC }),
          )
        : 1;
    return {
        view: { year: nextMonth.year, month: nextMonth.month },
        focusedIso:
            DateService.toISODate(
                DateService.fromParts(nextMonth.year, nextMonth.month, day, {
                    zone: UTC,
                }),
                { zone: UTC },
            ) ?? "",
    };
}
