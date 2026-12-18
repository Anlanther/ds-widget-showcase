import { DateService } from "@date-service/date-service";

export interface DsDateParts {
    readonly year: number;
    readonly month: number;
    readonly day: number;
}

export interface DsCalendarDay {
    readonly iso: string;
    readonly day: number;
    readonly inMonth: boolean;
}

export interface DsWeekdayLabel {
    readonly short: string;
    readonly long: string;
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const UTC = "UTC";

function pad4(value: number): string {
    return String(value).padStart(4, "0");
}

function parseIsoDateTime(value: string) {
    return DateService.parse(value, { format: "yyyy-MM-dd", zone: UTC });
}

function isValidIsoDate(value: string): boolean {
    if (!ISO_DATE_PATTERN.test(value)) {
        return false;
    }
    const dt = parseIsoDateTime(value);
    return dt.isValid && DateService.toISODate(dt) === value;
}

export function parseIsoDate(
    value: string | null | undefined,
): DsDateParts | null {
    if (!value) {
        return null;
    }
    const trimmed = value.trim();
    if (!isValidIsoDate(trimmed)) {
        return null;
    }
    const dt = parseIsoDateTime(trimmed);
    return { year: dt.year, month: dt.month - 1, day: dt.day };
}

export function formatIsoDate(
    year: number,
    month: number,
    day: number,
): string {
    const base = parseIsoDateTime(`${pad4(year)}-01-01`);
    const monthStart = DateService.addMonths(base, month, { zone: UTC });
    const date = DateService.addDays(monthStart, day - 1, { zone: UTC });
    return DateService.toISODate(date) ?? "";
}

export function dateFromIso(iso: string): Date | null {
    const trimmed = iso.trim();
    if (!isValidIsoDate(trimmed)) {
        return null;
    }
    return DateService.toJSDate(parseIsoDateTime(trimmed));
}

export function daysInMonth(year: number, month: number): number {
    const dt = parseIsoDateTime(formatIsoDate(year, month, 1));
    return DateService.daysInMonth(dt, { zone: UTC });
}

export function addDays(iso: string, days: number): string | null {
    const parts = parseIsoDate(iso);
    if (!parts) {
        return null;
    }
    const dt = parseIsoDateTime(iso.trim());
    const result = DateService.addDays(dt, days, { zone: UTC });
    return DateService.toISODate(result);
}

export function addMonths(iso: string, months: number): string | null {
    const parts = parseIsoDate(iso);
    if (!parts) {
        return null;
    }
    const dt = parseIsoDateTime(iso.trim());
    const result = DateService.addMonths(dt, months, { zone: UTC });
    return DateService.toISODate(result);
}

export function todayIso(): string {
    return DateService.toISODate(DateService.today()) ?? "";
}

export function buildMonthGrid(
    year: number,
    month: number,
    firstDayOfWeek: number,
): DsCalendarDay[] {
    const normalizedFirst = ((firstDayOfWeek % 7) + 7) % 7;
    const firstOfMonth = parseIsoDateTime(formatIsoDate(year, month, 1));
    if (!firstOfMonth.isValid) {
        return [];
    }
    const firstWeekday =
        DateService.isoWeekday(firstOfMonth, { zone: UTC }) % 7;
    const offset = (firstWeekday - normalizedFirst + 7) % 7;
    const start = DateService.addDays(firstOfMonth, -offset, { zone: UTC });
    const end = DateService.addDays(start, 41, { zone: UTC });

    return DateService.eachDay(start, end, { zone: UTC }).map((dt) => ({
        iso: DateService.toISODate(dt) ?? "",
        day: dt.day,
        inMonth: dt.year === year && dt.month === month + 1,
    }));
}

export function weekdayLabels(
    locale: string | undefined,
    firstDayOfWeek: number,
): DsWeekdayLabel[] {
    const normalizedFirst = ((firstDayOfWeek % 7) + 7) % 7;
    const reference = parseIsoDateTime("2024-01-07");
    const labels: DsWeekdayLabel[] = [];
    for (let index = 0; index < 7; index += 1) {
        const dayOffset = (normalizedFirst + index) % 7;
        const date = DateService.addDays(reference, dayOffset, { zone: UTC });
        labels.push({
            short: DateService.toLocaleString(
                date,
                { weekday: "short" },
                { locale },
            ),
            long: DateService.toLocaleString(
                date,
                { weekday: "long" },
                { locale },
            ),
        });
    }
    return labels;
}

export function formatDisplayDate(iso: string, locale?: string): string {
    const trimmed = iso.trim();
    if (!isValidIsoDate(trimmed)) {
        return iso;
    }
    return DateService.toLocaleString(
        parseIsoDateTime(trimmed),
        { year: "numeric", month: "short", day: "numeric" },
        { locale },
    );
}

export function formatLongDate(iso: string, locale?: string): string {
    const trimmed = iso.trim();
    if (!isValidIsoDate(trimmed)) {
        return iso;
    }
    return DateService.toLocaleString(
        parseIsoDateTime(trimmed),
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
    locale?: string,
): string {
    const dt = parseIsoDateTime(formatIsoDate(year, month, 1));
    if (!dt.isValid) {
        return "";
    }
    return DateService.toLocaleString(
        dt,
        { month: "long", year: "numeric" },
        { locale },
    );
}

export function normalizeDateInput(value: unknown): string | null {
    if (typeof value === "string") {
        const parts = parseIsoDate(value);
        return parts ? formatIsoDate(parts.year, parts.month, parts.day) : null;
    }
    if (value instanceof Date) {
        return DateService.toISODate(DateService.parse(value));
    }
    return null;
}

export function weekdayFromIso(iso: string): number {
    return DateService.isoWeekday(iso, { zone: UTC }) % 7;
}

export function compareIsoDates(a: string, b: string): number {
    return DateService.compare(a, b);
}
