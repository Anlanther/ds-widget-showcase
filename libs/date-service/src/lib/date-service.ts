import { DateTime } from "luxon";
import type {
    AddMonthsOptions,
    AdjustBusinessDayOptions,
    BusinessDayOptions,
    DateInput,
    DateOptions,
    DayCountConvention,
    DiffUnit,
    FormatOptions,
    Frequency,
    ParseOptions,
    ScheduleOptions,
    TenorOptions,
    Weekday,
    WeekOptions,
    WeekendOptions,
} from "./date-service.types";
import {
    adjustBusinessDayWith,
    assertBusinessDayPossible,
    buildHolidaySet,
    calendarDayNumber,
    dayKey,
    daysInMonthNumber,
    daysInYearNumber,
    getEffectiveZone,
    isBusinessDayDateTime,
    isLeapYearNumber,
    isWeekendDateTime,
    normalizeWeekendDays,
    parseDateTime,
    requireValid,
    resolveDateTime,
    resolvePair,
    rollBusinessDay,
    utcDayNumber,
    validateWeekStartsOn,
    wholeMonthsBetween,
} from "./internal/helpers";

const MONTH_STEPS: Record<Exclude<Frequency, "weekly">, number> = {
    monthly: 1,
    quarterly: 3,
    semiannual: 6,
    annual: 12,
};

interface TenorParts {
    years: number;
    months: number;
    weeks: number;
    days: number;
}

function assertFiniteAmount(amount: number, label = "amount"): void {
    if (!Number.isFinite(amount)) {
        throw new RangeError(`${label} must be a finite number.`);
    }
}

function parseTenor(tenor: string): TenorParts {
    const compact = tenor.replace(/\s+/g, "").toUpperCase();
    if (!/^(?:[+-]?\d+[DWMY])+$/.test(compact)) {
        throw new Error(
            `Invalid tenor "${tenor}". Expected a value such as "1D", "2W", "3M", "1Y", or a combination like "1Y6M".`,
        );
    }

    const parts: TenorParts = { years: 0, months: 0, weeks: 0, days: 0 };
    const tokens = compact.match(/[+-]?\d+[DWMY]/g) ?? [];

    for (const token of tokens) {
        const unit = token.slice(-1);
        const value = Number(token.slice(0, -1));
        switch (unit) {
            case "D":
                parts.days += value;
                break;
            case "W":
                parts.weeks += value;
                break;
            case "M":
                parts.months += value;
                break;
            case "Y":
                parts.years += value;
                break;
            default:
                throw new Error(`Unsupported tenor unit in "${tenor}".`);
        }
    }

    return parts;
}

function extremeDate(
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

function computeDayCountFraction(
    start: DateTime,
    end: DateTime,
    convention: DayCountConvention,
): number {
    const startNum = calendarDayNumber(start);
    const endNum = calendarDayNumber(end);
    if (startNum === endNum) {
        return 0;
    }

    const sign = endNum > startNum ? 1 : -1;
    const a = sign > 0 ? start : end;
    const b = sign > 0 ? end : start;
    const aNum = calendarDayNumber(a);
    const bNum = calendarDayNumber(b);
    const actualDays = bNum - aNum;
    let fraction: number;

    switch (convention) {
        case "actual/360":
            fraction = actualDays / 360;
            break;
        case "actual/365":
            fraction = actualDays / 365;
            break;
        case "actual/actual": {
            if (a.year === b.year) {
                fraction = actualDays / daysInYearNumber(a.year);
            } else {
                const daysInFirstYear = utcDayNumber(a.year + 1, 1, 1) - aNum;
                const daysInLastYear = bNum - utcDayNumber(b.year, 1, 1);
                fraction =
                    daysInFirstYear / daysInYearNumber(a.year) +
                    daysInLastYear / daysInYearNumber(b.year) +
                    (b.year - a.year - 1);
            }
            break;
        }
        case "30/360": {
            let d1 = a.day;
            let d2 = b.day;
            const startIsLastOfFebruary =
                a.month === 2 && a.day === daysInMonthNumber(a.year, 2);
            const endIsLastOfFebruary =
                b.month === 2 && b.day === daysInMonthNumber(b.year, 2);

            if (d1 === 31) d1 = 30;
            if (d2 === 31 && d1 === 30) d2 = 30;
            if (startIsLastOfFebruary) {
                d1 = 30;
                if (endIsLastOfFebruary) d2 = 30;
            }

            fraction =
                (360 * (b.year - a.year) +
                    30 * (b.month - a.month) +
                    (d2 - d1)) /
                360;
            break;
        }
        case "30e/360": {
            let d1 = a.day;
            let d2 = b.day;

            if (d1 === 31) d1 = 30;
            if (d2 === 31) d2 = 30;

            fraction =
                (360 * (b.year - a.year) +
                    30 * (b.month - a.month) +
                    (d2 - d1)) /
                360;
            break;
        }
        default: {
            const exhaustive: never = convention;
            throw new Error(
                `Unsupported day count convention: ${String(exhaustive)}`,
            );
        }
    }

    return sign * fraction;
}

/**
 * Stateless date utilities built on Luxon.
 * All methods are static so the class can be used without dependency injection.
 */
export class DateService {
    private constructor() {}

    // ---------------------------------------------------------------------------
    // Creation and parsing
    // ---------------------------------------------------------------------------

    /** Current date and time, optionally converted to a zone. */
    static now(zone?: string): DateTime {
        const current = DateTime.now();
        return zone ? current.setZone(zone) : current;
    }

    /** Current calendar day at midnight (start of day), optionally in a zone. */
    static today(zone?: string): DateTime {
        return DateService.now(zone).startOf("day");
    }

    /**
     * Parse a date input into a `DateTime`. ISO strings are tried first, followed by
     * RFC 2822, HTTP, and SQL formats, unless an explicit `format` is provided.
     */
    static parse(value: DateInput, options: ParseOptions = {}): DateTime {
        return parseDateTime(value, options);
    }

    /** Whether the input can be parsed into a valid date. */
    static isValid(value: DateInput, options?: ParseOptions): boolean {
        try {
            return DateService.parse(value, options).isValid;
        } catch {
            return false;
        }
    }

    // ---------------------------------------------------------------------------
    // Conversion and formatting
    // ---------------------------------------------------------------------------

    /** Convert an instant to another zone while preserving the instant. */
    static toZone(value: DateInput, zone: string): DateTime {
        return resolveDateTime(value, zone);
    }

    /** Convert a date to the local system zone. */
    static toLocal(value: DateInput): DateTime {
        return resolveDateTime(value).toLocal();
    }

    /** Convert to a JavaScript `Date`. */
    static toJSDate(value: DateInput, options: DateOptions = {}): Date {
        return resolveDateTime(value, options.zone).toJSDate();
    }

    /** Milliseconds since the Unix epoch. */
    static toMillis(value: DateInput): number {
        return resolveDateTime(value).toMillis();
    }

    /** Full ISO 8601 representation, or `null` for an invalid date. */
    static toISO(value: DateInput, options: DateOptions = {}): string | null {
        return resolveDateTime(value, options.zone).toISO();
    }

    /** ISO calendar date (`yyyy-MM-dd`), or `null` for an invalid date. */
    static toISODate(
        value: DateInput,
        options: DateOptions = {},
    ): string | null {
        return resolveDateTime(value, options.zone).toISODate();
    }

    /** Format with Luxon tokens such as `dd LLL yyyy`. */
    static format(
        value: DateInput,
        format: string,
        options: FormatOptions = {},
    ): string {
        let dt = resolveDateTime(value, options.zone);
        if (options.locale) {
            dt = dt.setLocale(options.locale);
        }
        return dt.toFormat(format);
    }

    // ---------------------------------------------------------------------------
    // Comparison and selection
    // ---------------------------------------------------------------------------

    static isBefore(start: DateInput, end: DateInput): boolean {
        return (
            resolveDateTime(start).toMillis() < resolveDateTime(end).toMillis()
        );
    }

    static isAfter(start: DateInput, end: DateInput): boolean {
        return (
            resolveDateTime(start).toMillis() > resolveDateTime(end).toMillis()
        );
    }

    /** Whether two inputs represent the same instant. */
    static isSame(start: DateInput, end: DateInput): boolean {
        return (
            resolveDateTime(start).toMillis() ===
            resolveDateTime(end).toMillis()
        );
    }

    /** Returns -1, 0, or 1 based on instant order, or `NaN` for an invalid date. */
    static compare(start: DateInput, end: DateInput): number {
        const startMs = resolveDateTime(start).toMillis();
        const endMs = resolveDateTime(end).toMillis();
        if (Number.isNaN(startMs) || Number.isNaN(endMs)) return NaN;
        if (startMs === endMs) return 0;
        return startMs < endMs ? -1 : 1;
    }

    /** Compare calendar days, resolving both inputs in the same zone. */
    static isSameDay(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): boolean {
        const pair = resolvePair(start, end, options.zone);
        if (!pair.start.isValid || !pair.end.isValid) return false;
        return (
            pair.start.year === pair.end.year &&
            pair.start.month === pair.end.month &&
            pair.start.day === pair.end.day
        );
    }

    static isSameMonth(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): boolean {
        const pair = resolvePair(start, end, options.zone);
        if (!pair.start.isValid || !pair.end.isValid) return false;
        return (
            pair.start.year === pair.end.year &&
            pair.start.month === pair.end.month
        );
    }

    static isSameYear(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): boolean {
        const pair = resolvePair(start, end, options.zone);
        if (!pair.start.isValid || !pair.end.isValid) return false;
        return pair.start.year === pair.end.year;
    }

    static isSameQuarter(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): boolean {
        const pair = resolvePair(start, end, options.zone);
        if (!pair.start.isValid || !pair.end.isValid) return false;
        return (
            pair.start.year === pair.end.year &&
            pair.start.quarter === pair.end.quarter
        );
    }

    /** Earliest date, compared by instant. */
    static min(...values: DateInput[]): DateTime {
        return extremeDate(values, "min");
    }

    /** Latest date, compared by instant. */
    static max(...values: DateInput[]): DateTime {
        return extremeDate(values, "max");
    }

    /** Restrict a date to an inclusive range. */
    static clamp(value: DateInput, min: DateInput, max: DateInput): DateTime {
        const valueDt = requireValid(resolveDateTime(value), "value");
        const minDt = requireValid(resolveDateTime(min), "min");
        const maxDt = requireValid(resolveDateTime(max), "max");
        if (minDt.toMillis() > maxDt.toMillis()) {
            throw new RangeError("min must not be after max.");
        }
        if (valueDt.toMillis() < minDt.toMillis()) return minDt;
        if (valueDt.toMillis() > maxDt.toMillis()) return maxDt;
        return valueDt;
    }

    // ---------------------------------------------------------------------------
    // Calendar arithmetic and boundaries
    // ---------------------------------------------------------------------------

    static addDays(
        value: DateInput,
        amount: number,
        options: DateOptions = {},
    ): DateTime {
        assertFiniteAmount(amount);
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.plus({ days: amount }) : dt;
    }

    static addWeeks(
        value: DateInput,
        amount: number,
        options: DateOptions = {},
    ): DateTime {
        assertFiniteAmount(amount);
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.plus({ weeks: amount }) : dt;
    }

    /**
     * Add months to a date. Luxon clamps day overflow (January 31 plus one month is
     * February 28 or 29). Set `endOfMonth` to snap to the last day of the target month.
     */
    static addMonths(
        value: DateInput,
        amount: number,
        options: AddMonthsOptions = {},
    ): DateTime {
        assertFiniteAmount(amount);
        let dt = resolveDateTime(value, options.zone);
        if (!dt.isValid) return dt;
        dt = dt.plus({ months: amount });
        if (options.endOfMonth && dt.isValid) {
            dt = dt.set({ day: dt.daysInMonth ?? dt.day });
        }
        return dt;
    }

    static addQuarters(
        value: DateInput,
        amount: number,
        options: DateOptions = {},
    ): DateTime {
        return DateService.addMonths(value, amount * 3, options);
    }

    static addYears(
        value: DateInput,
        amount: number,
        options: AddMonthsOptions = {},
    ): DateTime {
        assertFiniteAmount(amount);
        let dt = resolveDateTime(value, options.zone);
        if (!dt.isValid) return dt;
        dt = dt.plus({ years: amount });
        if (options.endOfMonth && dt.isValid) {
            dt = dt.set({ day: dt.daysInMonth ?? dt.day });
        }
        return dt;
    }

    static startOfDay(value: DateInput, options: DateOptions = {}): DateTime {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.startOf("day") : dt;
    }

    static endOfDay(value: DateInput, options: DateOptions = {}): DateTime {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.endOf("day") : dt;
    }

    /** Start of the week, defaulting to Monday and ignoring locale week settings. */
    static startOfWeek(value: DateInput, options: WeekOptions = {}): DateTime {
        const dt = resolveDateTime(value, options.zone);
        if (!dt.isValid) return dt;
        const weekStartsOn: Weekday = options.weekStartsOn ?? 1;
        validateWeekStartsOn(weekStartsOn);
        const offset = (dt.weekday - weekStartsOn + 7) % 7;
        return dt.minus({ days: offset }).startOf("day");
    }

    static endOfWeek(value: DateInput, options: WeekOptions = {}): DateTime {
        const start = DateService.startOfWeek(value, options);
        return start.isValid ? start.plus({ days: 6 }).endOf("day") : start;
    }

    static startOfMonth(value: DateInput, options: DateOptions = {}): DateTime {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.startOf("month") : dt;
    }

    static endOfMonth(value: DateInput, options: DateOptions = {}): DateTime {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.endOf("month") : dt;
    }

    static startOfQuarter(
        value: DateInput,
        options: DateOptions = {},
    ): DateTime {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.startOf("quarter") : dt;
    }

    static endOfQuarter(value: DateInput, options: DateOptions = {}): DateTime {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.endOf("quarter") : dt;
    }

    static startOfYear(value: DateInput, options: DateOptions = {}): DateTime {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.startOf("year") : dt;
    }

    static endOfYear(value: DateInput, options: DateOptions = {}): DateTime {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.endOf("year") : dt;
    }

    // ---------------------------------------------------------------------------
    // Calendar inspection
    // ---------------------------------------------------------------------------

    static daysInMonth(value: DateInput, options: DateOptions = {}): number {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? daysInMonthNumber(dt.year, dt.month) : NaN;
    }

    static daysInYear(value: DateInput, options: DateOptions = {}): number {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? daysInYearNumber(dt.year) : NaN;
    }

    static isLeapYear(value: DateInput, options: DateOptions = {}): boolean {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? isLeapYearNumber(dt.year) : false;
    }

    static isStartOfMonth(
        value: DateInput,
        options: DateOptions = {},
    ): boolean {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.day === 1 : false;
    }

    static isEndOfMonth(value: DateInput, options: DateOptions = {}): boolean {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid
            ? dt.day === daysInMonthNumber(dt.year, dt.month)
            : false;
    }

    /** ISO weekday: 1 = Monday, ..., 7 = Sunday. */
    static isoWeekday(value: DateInput, options: DateOptions = {}): number {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.weekday : NaN;
    }

    /** ISO week number of the year. */
    static isoWeekNumber(value: DateInput, options: DateOptions = {}): number {
        const dt = resolveDateTime(value, options.zone);
        if (!dt.isValid) return NaN;
        return dt.weekNumber ?? NaN;
    }

    /** Calendar quarter: 1 to 4. */
    static quarter(value: DateInput, options: DateOptions = {}): number {
        const dt = resolveDateTime(value, options.zone);
        return dt.isValid ? dt.quarter : NaN;
    }

    static isWeekend(value: DateInput, options: WeekendOptions = {}): boolean {
        const dt = resolveDateTime(value, options.zone);
        if (!dt.isValid) return false;
        return isWeekendDateTime(dt, normalizeWeekendDays(options.weekendDays));
    }

    static isWeekday(value: DateInput, options: WeekendOptions = {}): boolean {
        const dt = resolveDateTime(value, options.zone);
        if (!dt.isValid) return false;
        return !isWeekendDateTime(
            dt,
            normalizeWeekendDays(options.weekendDays),
        );
    }

    // ---------------------------------------------------------------------------
    // Differences and ranges
    // ---------------------------------------------------------------------------

    /**
     * Signed difference using Luxon's unit conversion. Positive when `end` is after
     * `start`; may be fractional.
     */
    static diff(
        start: DateInput,
        end: DateInput,
        unit: DiffUnit,
        options: DateOptions = {},
    ): number {
        const pair = resolvePair(start, end, options.zone);
        if (!pair.start.isValid || !pair.end.isValid) return NaN;
        return pair.end.diff(pair.start, unit).as(unit);
    }

    /** Signed whole calendar days between two dates (time of day is ignored). */
    static diffInDays(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): number {
        const pair = resolvePair(start, end, options.zone);
        if (!pair.start.isValid || !pair.end.isValid) return NaN;
        return calendarDayNumber(pair.end) - calendarDayNumber(pair.start);
    }

    /** Signed whole calendar weeks between two dates, truncated toward zero. */
    static diffInWeeks(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): number {
        return Math.trunc(DateService.diffInDays(start, end, options) / 7);
    }

    /**
     * Signed whole calendar months between two dates. Two last days of their
     * respective months count as one full month even when their day numbers differ.
     */
    static diffInMonths(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): number {
        const pair = resolvePair(start, end, options.zone);
        if (!pair.start.isValid || !pair.end.isValid) return NaN;
        return wholeMonthsBetween(pair.start, pair.end);
    }

    /** Signed whole calendar years between two dates. */
    static diffInYears(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): number {
        return Math.trunc(DateService.diffInMonths(start, end, options) / 12);
    }

    /** Every calendar day from `start` to `end`, inclusive, at the start of each day. */
    static eachDay(
        start: DateInput,
        end: DateInput,
        options: DateOptions = {},
    ): DateTime[] {
        const pair = resolvePair(start, end, options.zone);
        const startDt = requireValid(pair.start, "start").startOf("day");
        const endDt = requireValid(pair.end, "end").startOf("day");
        const startNum = calendarDayNumber(startDt);
        const endNum = calendarDayNumber(endDt);
        if (endNum < startNum) {
            throw new RangeError("end must not be before start.");
        }

        const days: DateTime[] = [];
        for (let offset = 0; offset <= endNum - startNum; offset += 1) {
            days.push(startDt.plus({ days: offset }));
        }
        return days;
    }

    // ---------------------------------------------------------------------------
    // Financial: business days and holidays
    // ---------------------------------------------------------------------------

    static isHoliday(
        value: DateInput,
        options: BusinessDayOptions = {},
    ): boolean {
        const dt = requireValid(resolveDateTime(value, options.zone), "value");
        const holidays = buildHolidaySet(
            options.holidays,
            getEffectiveZone(dt, options.zone),
        );
        return holidays.has(dayKey(dt));
    }

    static isBusinessDay(
        value: DateInput,
        options: BusinessDayOptions = {},
    ): boolean {
        const dt = requireValid(resolveDateTime(value, options.zone), "value");
        const weekendDays = normalizeWeekendDays(options.weekendDays);
        const holidays = buildHolidaySet(
            options.holidays,
            getEffectiveZone(dt, options.zone),
        );
        return isBusinessDayDateTime(dt, weekendDays, holidays);
    }

    /**
     * First business day strictly after the given date. The result preserves the
     * time of day.
     */
    static nextBusinessDay(
        value: DateInput,
        options: BusinessDayOptions = {},
    ): DateTime {
        return DateService.addBusinessDays(value, 1, options);
    }

    /**
     * First business day strictly before the given date. The result preserves the
     * time of day.
     */
    static previousBusinessDay(
        value: DateInput,
        options: BusinessDayOptions = {},
    ): DateTime {
        return DateService.addBusinessDays(value, -1, options);
    }

    /**
     * Move a date to a business day according to a convention. Already-valid business
     * days are returned unchanged. `modifiedFollowing` and `modifiedPreceding` avoid
     * crossing a month boundary.
     */
    static adjustBusinessDay(
        value: DateInput,
        options: AdjustBusinessDayOptions = {},
    ): DateTime {
        const dt = requireValid(resolveDateTime(value, options.zone), "value");
        const weekendDays = normalizeWeekendDays(options.weekendDays);
        assertBusinessDayPossible(weekendDays);
        const holidays = buildHolidaySet(
            options.holidays,
            getEffectiveZone(dt, options.zone),
        );
        return adjustBusinessDayWith(
            dt,
            options.convention ?? "following",
            weekendDays,
            holidays,
        );
    }

    /**
     * Add (or subtract, for a negative amount) business days. Non-business starting
     * dates are allowed; each encountered business day counts toward the amount.
     */
    static addBusinessDays(
        value: DateInput,
        amount: number,
        options: BusinessDayOptions = {},
    ): DateTime {
        if (!Number.isInteger(amount)) {
            throw new RangeError("amount must be an integer.");
        }
        const dt = requireValid(resolveDateTime(value, options.zone), "value");
        const weekendDays = normalizeWeekendDays(options.weekendDays);
        assertBusinessDayPossible(weekendDays);
        const holidays = buildHolidaySet(
            options.holidays,
            getEffectiveZone(dt, options.zone),
        );

        if (amount === 0) {
            return dt;
        }

        const direction: 1 | -1 = amount > 0 ? 1 : -1;
        let remaining = amount;
        let current = dt;

        while (remaining !== 0) {
            current = current.plus({ days: direction });
            if (isBusinessDayDateTime(current, weekendDays, holidays)) {
                remaining -= direction;
            }
        }

        return current;
    }

    static subtractBusinessDays(
        value: DateInput,
        amount: number,
        options: BusinessDayOptions = {},
    ): DateTime {
        return DateService.addBusinessDays(value, -amount, options);
    }

    /**
     * Signed number of business days in the interval `(start, end]` when `end` is after
     * `start`, and the negated count when `end` is before `start`.
     */
    static businessDaysBetween(
        start: DateInput,
        end: DateInput,
        options: BusinessDayOptions = {},
    ): number {
        const pair = resolvePair(start, end, options.zone);
        const startDt = requireValid(pair.start, "start");
        const endDt = requireValid(pair.end, "end");
        const weekendDays = normalizeWeekendDays(options.weekendDays);
        assertBusinessDayPossible(weekendDays);
        const holidays = buildHolidaySet(options.holidays, pair.zone);

        const startNum = calendarDayNumber(startDt);
        const endNum = calendarDayNumber(endDt);
        if (startNum === endNum) return 0;

        const forward = endNum > startNum;
        const earlier = (forward ? startDt : endDt).startOf("day");
        const totalDays = Math.abs(endNum - startNum);
        let current = earlier;
        let count = 0;

        for (let day = 0; day < totalDays; day += 1) {
            current = current.plus({ days: 1 });
            if (isBusinessDayDateTime(current, weekendDays, holidays)) {
                count += 1;
            }
        }

        return forward ? count : -count;
    }

    /** Inclusive number of business days from `start` to `end`. */
    static businessDaysInRange(
        start: DateInput,
        end: DateInput,
        options: BusinessDayOptions = {},
    ): number {
        const pair = resolvePair(start, end, options.zone);
        const startDt = requireValid(pair.start, "start").startOf("day");
        const endDt = requireValid(pair.end, "end").startOf("day");
        const weekendDays = normalizeWeekendDays(options.weekendDays);
        assertBusinessDayPossible(weekendDays);
        const holidays = buildHolidaySet(options.holidays, pair.zone);

        const startNum = calendarDayNumber(startDt);
        const endNum = calendarDayNumber(endDt);
        if (endNum < startNum) {
            throw new RangeError("end must not be before start.");
        }

        let current = startDt;
        let count = 0;
        for (let day = 0; day <= endNum - startNum; day += 1) {
            if (isBusinessDayDateTime(current, weekendDays, holidays)) {
                count += 1;
            }
            current = current.plus({ days: 1 });
        }
        return count;
    }

    static firstBusinessDayOfMonth(
        value: DateInput,
        options: BusinessDayOptions = {},
    ): DateTime {
        const dt = requireValid(resolveDateTime(value, options.zone), "value");
        const weekendDays = normalizeWeekendDays(options.weekendDays);
        assertBusinessDayPossible(weekendDays);
        const holidays = buildHolidaySet(
            options.holidays,
            getEffectiveZone(dt, options.zone),
        );
        const first = dt.startOf("month");
        const adjusted = isBusinessDayDateTime(first, weekendDays, holidays)
            ? first
            : rollBusinessDay(first, 1, weekendDays, holidays);

        if (adjusted.year !== first.year || adjusted.month !== first.month) {
            throw new Error("No business day found in the month.");
        }
        return adjusted;
    }

    static lastBusinessDayOfMonth(
        value: DateInput,
        options: BusinessDayOptions = {},
    ): DateTime {
        const dt = requireValid(resolveDateTime(value, options.zone), "value");
        const weekendDays = normalizeWeekendDays(options.weekendDays);
        assertBusinessDayPossible(weekendDays);
        const holidays = buildHolidaySet(
            options.holidays,
            getEffectiveZone(dt, options.zone),
        );
        const last = dt.endOf("month").startOf("day");
        const adjusted = isBusinessDayDateTime(last, weekendDays, holidays)
            ? last
            : rollBusinessDay(last, -1, weekendDays, holidays);

        if (adjusted.year !== last.year || adjusted.month !== last.month) {
            throw new Error("No business day found in the month.");
        }
        return adjusted;
    }

    // ---------------------------------------------------------------------------
    // Financial: tenors, schedules, and day counts
    // ---------------------------------------------------------------------------

    /**
     * Add a tenor such as `1D`, `2W`, `3M`, `1Y`, or a combination like `1Y6M`.
     * Optionally preserve end-of-month and apply a business day convention.
     */
    static addTenor(
        value: DateInput,
        tenor: string,
        options: TenorOptions = {},
    ): DateTime {
        const parts = parseTenor(tenor);
        const dt = requireValid(resolveDateTime(value, options.zone), "value");
        let result = dt.plus({
            years: parts.years,
            months: parts.months,
            weeks: parts.weeks,
            days: parts.days,
        });

        if (
            options.endOfMonth &&
            (parts.years !== 0 || parts.months !== 0) &&
            result.isValid
        ) {
            result = result.set({ day: result.daysInMonth ?? result.day });
        }

        if (options.convention && options.convention !== "none") {
            result = DateService.adjustBusinessDay(result, {
                convention: options.convention,
                holidays: options.holidays,
                weekendDays: options.weekendDays,
                zone: getEffectiveZone(result, options.zone),
            });
        }

        return result;
    }

    /**
     * Generate a schedule of dates from `start` to `end`, inclusive, at the start of
     * each day. Period dates are generated from the start date without drift, and the
     * end date is always included. The default convention is `modifiedFollowing`.
     */
    static generateSchedule(
        start: DateInput,
        end: DateInput,
        frequency: Frequency,
        options: ScheduleOptions = {},
    ): DateTime[] {
        const pair = resolvePair(start, end, options.zone);
        const base = requireValid(pair.start, "start").startOf("day");
        const target = requireValid(pair.end, "end").startOf("day");
        const weekendDays = normalizeWeekendDays(options.weekendDays);
        assertBusinessDayPossible(weekendDays);
        const holidays = buildHolidaySet(options.holidays, pair.zone);
        const convention = options.convention ?? "modifiedFollowing";

        const baseNum = calendarDayNumber(base);
        const targetNum = calendarDayNumber(target);
        if (targetNum < baseNum) {
            throw new RangeError("end must not be before start.");
        }

        const adjust = (date: DateTime): DateTime =>
            adjustBusinessDayWith(
                date,
                convention,
                weekendDays,
                holidays,
            ).startOf("day");

        if (targetNum === baseNum) {
            return [adjust(base)];
        }

        const dates: DateTime[] = [];

        if (frequency === "weekly") {
            let index = 0;
            while (true) {
                const candidate = base.plus({ weeks: index });
                if (calendarDayNumber(candidate) >= targetNum) break;
                dates.push(candidate);
                index += 1;
            }
        } else {
            const step = MONTH_STEPS[frequency] as number | undefined;
            if (!step) {
                throw new Error(`Unsupported frequency: ${String(frequency)}`);
            }

            const preserveEndOfMonth =
                options.endOfMonth ?? DateService.isEndOfMonth(base);
            let index = 0;
            while (true) {
                let candidate = base.plus({ months: index * step });
                if (index > 0 && preserveEndOfMonth) {
                    candidate = candidate.set({
                        day: candidate.daysInMonth ?? candidate.day,
                    });
                }
                if (calendarDayNumber(candidate) >= targetNum) break;
                dates.push(candidate);
                index += 1;
            }
        }

        dates.push(target);
        return dates.map(adjust);
    }

    /**
     * Year fraction between two dates under a day count convention. Positive when
     * `end` is after `start`.
     */
    static dayCountFraction(
        start: DateInput,
        end: DateInput,
        convention: DayCountConvention,
        options: DateOptions = {},
    ): number {
        const pair = resolvePair(start, end, options.zone);
        const startDt = requireValid(pair.start, "start");
        const endDt = requireValid(pair.end, "end");
        return computeDayCountFraction(startDt, endDt, convention);
    }

    /** Alias for `dayCountFraction`. */
    static yearFraction(
        start: DateInput,
        end: DateInput,
        convention: DayCountConvention,
        options: DateOptions = {},
    ): number {
        return DateService.dayCountFraction(start, end, convention, options);
    }
}
