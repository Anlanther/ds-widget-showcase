import type { DateTime } from "luxon";
import type {
    AddMonthsOptions,
    DateInput,
    DateOptions,
    DiffUnit,
    MonthGridDay,
    MonthGridOptions,
    Weekday,
    WeekendOptions,
    WeekOptions,
} from "../date-service.types";
import { CalendarDateService } from "./calendar-date-service";
import {
    assertFiniteAmount,
    calendarDayNumber,
    daysInMonthNumber,
    daysInYearNumber,
    isLeapYearNumber,
    isWeekendDateTime,
    normalizeWeekendDays,
    requireValid,
    resolveDateTime,
    resolvePair,
    validateWeekStartsOn,
    wholeMonthsBetween,
} from "./helpers";

/**
 * Calendar arithmetic, boundaries, inspection, differences, and ranges.
 */
export abstract class CalendarMathDateService extends CalendarDateService {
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
        return CalendarMathDateService.addMonths(value, amount * 3, options);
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
        const start = CalendarMathDateService.startOfWeek(value, options);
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
        return Math.trunc(
            CalendarMathDateService.diffInDays(start, end, options) / 7,
        );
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
        return Math.trunc(
            CalendarMathDateService.diffInMonths(start, end, options) / 12,
        );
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

    /**
     * Calendar grid for the month containing `value`, starting at `weekStartsOn`.
     * Each entry reports whether the date belongs to that month.
     */
    static monthGrid(
        value: DateInput,
        options: MonthGridOptions = {},
    ): MonthGridDay[] {
        const dt = resolveDateTime(value, options.zone);
        if (!dt.isValid) return [];
        const weekCount = options.weekCount ?? 6;
        if (!Number.isInteger(weekCount) || weekCount < 1) {
            throw new RangeError("weekCount must be a positive integer.");
        }
        const monthStart = dt.startOf("month");
        const start = CalendarMathDateService.startOfWeek(monthStart, options);
        const end = start.plus({ days: weekCount * 7 - 1 });
        return CalendarMathDateService.eachDay(start, end, options).map(
            (date) => ({
                date,
                inMonth:
                    date.year === monthStart.year &&
                    date.month === monthStart.month,
            }),
        );
    }
}
