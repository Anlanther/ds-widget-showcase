import { DateTime } from "luxon";
import type {
    DateInput,
    DateOptions,
    FormatOptions,
    ParseOptions,
} from "../date-service.types";
import {
    extremeDate,
    parseDateTime,
    requireValid,
    resolveDateTime,
    resolvePair,
} from "./helpers";

/**
 * Creation, parsing, conversion, formatting, comparison, and selection methods.
 */
export abstract class CalendarDateService {
    /** Current date and time, optionally converted to a zone. */
    static now(zone?: string): DateTime {
        const current = DateTime.now();
        return zone ? current.setZone(zone) : current;
    }

    /** Current calendar day at midnight (start of day), optionally in a zone. */
    static today(zone?: string): DateTime {
        return CalendarDateService.now(zone).startOf("day");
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
            return CalendarDateService.parse(value, options).isValid;
        } catch {
            return false;
        }
    }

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

    /** Current instant in milliseconds since the Unix epoch. */
    static nowMillis(): number {
        return CalendarDateService.now().toMillis();
    }

    /** Current instant in UTC ISO 8601 format with a trailing `Z`. */
    static nowISO(): string {
        return CalendarDateService.toISOString(CalendarDateService.now()) ?? "";
    }

    /** UTC ISO 8601 representation with a trailing `Z`, or `null` for an invalid date. */
    static toISOString(value: DateInput): string | null {
        return resolveDateTime(value).toUTC().toISO();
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

    /** Format with `Intl.DateTimeFormat` options, using the supplied locale when present. */
    static toLocaleString(
        value: DateInput,
        format: Intl.DateTimeFormatOptions,
        options: FormatOptions = {},
    ): string {
        let dt = resolveDateTime(value, options.zone);
        if (options.locale) {
            dt = dt.setLocale(options.locale);
        }
        return dt.toLocaleString(format);
    }

    /** Format a date without time using `Intl.DateTimeFormat` options. */
    static toLocaleDateString(
        value: DateInput,
        format: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "numeric",
            day: "numeric",
        },
        options: FormatOptions = {},
    ): string {
        return CalendarDateService.toLocaleString(value, format, options);
    }

    /** Format a time without date using `Intl.DateTimeFormat` options. */
    static toLocaleTimeString(
        value: DateInput,
        format: Intl.DateTimeFormatOptions = {
            hour: "numeric",
            minute: "numeric",
            second: "numeric",
        },
        options: FormatOptions = {},
    ): string {
        return CalendarDateService.toLocaleString(value, format, options);
    }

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
}
