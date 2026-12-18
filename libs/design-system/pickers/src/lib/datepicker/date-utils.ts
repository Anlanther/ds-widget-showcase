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

function pad2(value: number): string {
    return String(value).padStart(2, "0");
}

export function parseIsoDate(
    value: string | null | undefined,
): DsDateParts | null {
    if (!value) {
        return null;
    }
    const match = ISO_DATE_PATTERN.exec(value.trim());
    if (!match) {
        return null;
    }
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    if (month < 0 || month > 11 || day < 1 || day > 31) {
        return null;
    }
    const date = new Date(Date.UTC(year, month, day));
    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month ||
        date.getUTCDate() !== day
    ) {
        return null;
    }
    return { year, month, day };
}

export function formatIsoDate(
    year: number,
    month: number,
    day: number,
): string {
    const date = new Date(Date.UTC(year, month, day));
    return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(
        date.getUTCDate(),
    )}`;
}

export function dateFromIso(iso: string): Date | null {
    const parts = parseIsoDate(iso);
    if (!parts) {
        return null;
    }
    return new Date(Date.UTC(parts.year, parts.month, parts.day));
}

export function daysInMonth(year: number, month: number): number {
    return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

export function addDays(iso: string, days: number): string | null {
    const date = dateFromIso(iso);
    if (!date) {
        return null;
    }
    date.setUTCDate(date.getUTCDate() + days);
    return formatIsoDate(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
    );
}

export function addMonths(iso: string, months: number): string | null {
    const parts = parseIsoDate(iso);
    if (!parts) {
        return null;
    }
    const totalMonths = parts.year * 12 + parts.month + months;
    const year = Math.floor(totalMonths / 12);
    const month = ((totalMonths % 12) + 12) % 12;
    const day = Math.min(parts.day, daysInMonth(year, month));
    return formatIsoDate(year, month, day);
}

export function todayIso(): string {
    const now = new Date();
    return formatIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function buildMonthGrid(
    year: number,
    month: number,
    firstDayOfWeek: number,
): DsCalendarDay[] {
    const normalizedFirst = ((firstDayOfWeek % 7) + 7) % 7;
    const firstDate = new Date(Date.UTC(year, month, 1));
    const firstWeekday = firstDate.getUTCDay();
    const offset = (firstWeekday - normalizedFirst + 7) % 7;
    const days: DsCalendarDay[] = [];
    for (let index = 0; index < 42; index += 1) {
        const cell = new Date(Date.UTC(year, month, 1 - offset + index));
        const cellYear = cell.getUTCFullYear();
        const cellMonth = cell.getUTCMonth();
        const cellDay = cell.getUTCDate();
        days.push({
            iso: formatIsoDate(cellYear, cellMonth, cellDay),
            day: cellDay,
            inMonth: cellYear === year && cellMonth === month,
        });
    }
    return days;
}

export function weekdayLabels(
    locale: string | undefined,
    firstDayOfWeek: number,
): DsWeekdayLabel[] {
    const normalizedFirst = ((firstDayOfWeek % 7) + 7) % 7;
    const shortFormatter = new Intl.DateTimeFormat(locale, {
        weekday: "short",
        timeZone: "UTC",
    });
    const longFormatter = new Intl.DateTimeFormat(locale, {
        weekday: "long",
        timeZone: "UTC",
    });
    const labels: DsWeekdayLabel[] = [];
    for (let index = 0; index < 7; index += 1) {
        const dayOffset = (normalizedFirst + index) % 7;
        const date = new Date(Date.UTC(2024, 0, 7 + dayOffset));
        labels.push({
            short: shortFormatter.format(date),
            long: longFormatter.format(date),
        });
    }
    return labels;
}

export function formatDisplayDate(
    iso: string,
    locale?: string,
): string {
    const date = dateFromIso(iso);
    if (!date) {
        return iso;
    }
    return new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    }).format(date);
}

export function formatLongDate(iso: string, locale?: string): string {
    const date = dateFromIso(iso);
    if (!date) {
        return iso;
    }
    return new Intl.DateTimeFormat(locale, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    }).format(date);
}

export function formatMonthYear(
    year: number,
    month: number,
    locale?: string,
): string {
    return new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(Date.UTC(year, month, 1)));
}

export function normalizeDateInput(value: unknown): string | null {
    if (typeof value === "string") {
        const parts = parseIsoDate(value);
        return parts ? formatIsoDate(parts.year, parts.month, parts.day) : null;
    }
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return formatIsoDate(
            value.getFullYear(),
            value.getMonth(),
            value.getDate(),
        );
    }
    return null;
}
