import { DateTime } from "luxon";
import type {
    BusinessDayConvention,
    DateInput,
    ParseOptions,
    Weekday,
} from "../date-service.types";

export const MS_PER_DAY = 86_400_000;

const DEFAULT_WEEKEND_DAYS: readonly Weekday[] = [6, 7];
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export interface ResolvedPair {
    start: DateTime;
    end: DateTime;
    zone: string | undefined;
}

/**
 * Parse any supported date input into a Luxon `DateTime`.
 * Invalid input produces an invalid `DateTime` rather than throwing.
 */
export function parseDateTime(
    value: DateInput,
    options: ParseOptions = {},
): DateTime {
    const { zone, format, locale } = options;

    if (DateTime.isDateTime(value)) {
        return zone ? value.setZone(zone) : value;
    }

    if (value instanceof Date) {
        const dt = DateTime.fromJSDate(value, { zone });
        return locale ? dt.setLocale(locale) : dt;
    }

    if (typeof value === "number") {
        const dt = DateTime.fromMillis(value, { zone });
        return locale ? dt.setLocale(locale) : dt;
    }

    const parseOptions = { zone, locale };

    if (format) {
        return DateTime.fromFormat(value, format, parseOptions);
    }

    const iso = DateTime.fromISO(value, parseOptions);
    if (iso.isValid) return iso;

    const rfc2822 = DateTime.fromRFC2822(value, parseOptions);
    if (rfc2822.isValid) return rfc2822;

    const http = DateTime.fromHTTP(value, parseOptions);
    if (http.isValid) return http;

    const sql = DateTime.fromSQL(value, parseOptions);
    if (sql.isValid) return sql;

    return DateTime.invalid("Unable to parse date string", value);
}

export function resolveDateTime(value: DateInput, zone?: string): DateTime {
    return parseDateTime(value, zone === undefined ? {} : { zone });
}

/**
 * Resolve two inputs into the same zone, defaulting to the start date's zone.
 */
export function resolvePair(
    start: DateInput,
    end: DateInput,
    zone?: string,
): ResolvedPair {
    const startDt = resolveDateTime(start, zone);
    const effectiveZone =
        zone ?? (startDt.isValid ? (startDt.zoneName ?? undefined) : undefined);
    const endDt = resolveDateTime(end, effectiveZone);
    return { start: startDt, end: endDt, zone: effectiveZone };
}

export function requireValid(dt: DateTime, label: string): DateTime {
    if (!dt.isValid) {
        const reason = dt.invalidReason ?? "unknown reason";
        throw new RangeError(`Invalid date provided for ${label}: ${reason}`);
    }
    return dt;
}

export function assertFiniteAmount(amount: number, label = "amount"): void {
    if (!Number.isFinite(amount)) {
        throw new RangeError(`${label} must be a finite number.`);
    }
}

export function extremeDate(
    values: readonly DateInput[],
    mode: "min" | "max",
): DateTime {
    if (values.length === 0) {
        throw new RangeError("At least one date is required.");
    }

    let best = requireValid(resolveDateTime(values[0]), "date");
    for (let index = 1; index < values.length; index += 1) {
        const candidate = requireValid(resolveDateTime(values[index]), "date");
        const isBetter =
            mode === "min"
                ? candidate.toMillis() < best.toMillis()
                : candidate.toMillis() > best.toMillis();
        if (isBetter) {
            best = candidate;
        }
    }
    return best;
}

export function getEffectiveZone(
    dt: DateTime,
    zone?: string,
): string | undefined {
    return zone ?? dt.zoneName ?? undefined;
}

export function utcDayNumber(year: number, month: number, day: number): number {
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    date.setUTCHours(0, 0, 0, 0);
    return Math.floor(date.getTime() / MS_PER_DAY);
}

export function calendarDayNumber(dt: DateTime): number {
    return utcDayNumber(dt.year, dt.month, dt.day);
}

export function dayKey(dt: DateTime): string {
    const year = String(dt.year).padStart(4, "0");
    const month = String(dt.month).padStart(2, "0");
    const day = String(dt.day).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export function isLeapYearNumber(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInYearNumber(year: number): number {
    return isLeapYearNumber(year) ? 366 : 365;
}

export function daysInMonthNumber(year: number, month: number): number {
    if (month === 2 && isLeapYearNumber(year)) {
        return 29;
    }
    return DAYS_IN_MONTH[month - 1] ?? 0;
}

export function isLastDayOfMonthParts(
    year: number,
    month: number,
    day: number,
): boolean {
    return day === daysInMonthNumber(year, month);
}

export function normalizeWeekendDays(days?: readonly Weekday[]): Set<number> {
    const result = new Set<number>();
    for (const day of days ?? DEFAULT_WEEKEND_DAYS) {
        if (!Number.isInteger(day) || day < 1 || day > 7) {
            throw new RangeError(
                `Invalid weekday: ${String(day)}. Expected an integer from 1 (Monday) to 7 (Sunday).`,
            );
        }
        result.add(day);
    }
    return result;
}

export function assertBusinessDayPossible(weekendDays: Set<number>): void {
    if (weekendDays.size >= 7) {
        throw new Error("At least one day of the week must be a business day.");
    }
}

export function validateWeekStartsOn(weekStartsOn: Weekday): void {
    if (
        !Number.isInteger(weekStartsOn) ||
        weekStartsOn < 1 ||
        weekStartsOn > 7
    ) {
        throw new RangeError(
            `Invalid week start: ${String(weekStartsOn)}. Expected an integer from 1 (Monday) to 7 (Sunday).`,
        );
    }
}

export function buildHolidaySet(
    holidays: readonly DateInput[] | undefined,
    zone: string | undefined,
): Set<string> {
    const result = new Set<string>();
    for (const holiday of holidays ?? []) {
        const dt = requireValid(resolveDateTime(holiday, zone), "holiday");
        result.add(dayKey(dt));
    }
    return result;
}

export function isWeekendDateTime(
    dt: DateTime,
    weekendDays: Set<number>,
): boolean {
    return weekendDays.has(dt.weekday);
}

export function isBusinessDayDateTime(
    dt: DateTime,
    weekendDays: Set<number>,
    holidays: Set<string>,
): boolean {
    return !weekendDays.has(dt.weekday) && !holidays.has(dayKey(dt));
}

export function rollBusinessDay(
    start: DateTime,
    direction: 1 | -1,
    weekendDays: Set<number>,
    holidays: Set<string>,
): DateTime {
    const maxSteps = 7 * (holidays.size + 2);
    let current = start;

    for (let step = 0; step < maxSteps; step += 1) {
        current = current.plus({ days: direction });
        if (isBusinessDayDateTime(current, weekendDays, holidays)) {
            return current;
        }
    }

    throw new Error(
        "Unable to find a business day. Check weekendDays and holidays.",
    );
}

export function adjustBusinessDayWith(
    dt: DateTime,
    convention: BusinessDayConvention,
    weekendDays: Set<number>,
    holidays: Set<string>,
): DateTime {
    if (
        convention === "none" ||
        isBusinessDayDateTime(dt, weekendDays, holidays)
    ) {
        return dt;
    }

    switch (convention) {
        case "following":
            return rollBusinessDay(dt, 1, weekendDays, holidays);
        case "preceding":
            return rollBusinessDay(dt, -1, weekendDays, holidays);
        case "modifiedFollowing": {
            const following = rollBusinessDay(dt, 1, weekendDays, holidays);
            if (following.year === dt.year && following.month === dt.month) {
                return following;
            }
            return rollBusinessDay(dt, -1, weekendDays, holidays);
        }
        case "modifiedPreceding": {
            const preceding = rollBusinessDay(dt, -1, weekendDays, holidays);
            if (preceding.year === dt.year && preceding.month === dt.month) {
                return preceding;
            }
            return rollBusinessDay(dt, 1, weekendDays, holidays);
        }
        default: {
            const exhaustive: never = convention;
            throw new Error(
                `Unsupported business day convention: ${String(exhaustive)}`,
            );
        }
    }
}

export function wholeMonthsBetween(start: DateTime, end: DateTime): number {
    const startNum = calendarDayNumber(start);
    const endNum = calendarDayNumber(end);
    if (startNum === endNum) return 0;

    const reversed = startNum > endNum;
    const a = reversed ? end : start;
    const b = reversed ? start : end;

    let months = (b.year - a.year) * 12 + (b.month - a.month);
    const bothEndOfMonth =
        isLastDayOfMonthParts(a.year, a.month, a.day) &&
        isLastDayOfMonthParts(b.year, b.month, b.day);
    if (b.day < a.day && !bothEndOfMonth) {
        months -= 1;
    }

    return reversed ? -months : months;
}
