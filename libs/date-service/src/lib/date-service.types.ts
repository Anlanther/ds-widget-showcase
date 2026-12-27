import type { DateTime } from "luxon";

/**
 * Any value that can be resolved to a Luxon `DateTime`.
 * Numbers are interpreted as milliseconds since the Unix epoch.
 */
export type DateInput = DateTime | Date | number | string;

/**
 * ISO weekday number: 1 = Monday, ..., 7 = Sunday.
 */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface DateOptions {
    /** IANA zone name (for example `America/New_York`) or fixed offset (for example `UTC+2`). */
    zone?: string;
}

export interface ParseOptions extends DateOptions {
    /** Explicit input format, using Luxon format tokens. When omitted, common formats are detected. */
    format?: string;
    /** BCP 47 locale tag used for parsing. */
    locale?: string;
}

export interface FormatOptions extends DateOptions {
    /** BCP 47 locale tag used for formatting. */
    locale?: string;
}

export interface WeekOptions extends DateOptions {
    /** First day of the week. Defaults to Monday (1). */
    weekStartsOn?: Weekday;
}

export interface WeekdayLabel {
    readonly short: string;
    readonly long: string;
}

export interface WeekdayLabelsOptions extends FormatOptions {
    /** First day of the week. Defaults to Monday (1). */
    weekStartsOn?: Weekday;
}

export interface MonthGridDay {
    readonly date: DateTime;
    readonly inMonth: boolean;
}

export interface MonthGridOptions extends WeekOptions {
    /** Number of week rows to include. Defaults to 6. */
    weekCount?: number;
}

export interface WeekendOptions extends DateOptions {
    /** Days treated as weekend. Defaults to Saturday and Sunday ([6, 7]). */
    weekendDays?: readonly Weekday[];
}

export interface BusinessDayOptions extends WeekendOptions {
    /** Holidays that are not business days. Holidays are matched by calendar date. */
    holidays?: readonly DateInput[];
}

export interface AddMonthsOptions extends DateOptions {
    /** Snap the result to the last day of the resulting month. */
    endOfMonth?: boolean;
}

export type BusinessDayConvention =
    | "following"
    | "preceding"
    | "modifiedFollowing"
    | "modifiedPreceding"
    | "none";

export interface AdjustBusinessDayOptions extends BusinessDayOptions {
    /** Business day convention. Defaults to `following`. */
    convention?: BusinessDayConvention;
}

export interface TenorOptions extends BusinessDayOptions {
    /** Business day convention applied after adding the tenor. Defaults to no adjustment. */
    convention?: BusinessDayConvention;
    /** Preserve end-of-month when the tenor contains years or months. */
    endOfMonth?: boolean;
}

/**
 * Supported day count conventions for year fractions.
 *
 * - `actual/actual`: ISDA actual/actual, split by calendar year.
 * - `actual/365`: actual/365 fixed.
 * - `actual/360`: actual/360.
 * - `30/360`: US 30/360 (bond basis).
 * - `30e/360`: Eurobond 30E/360.
 */
export type DayCountConvention =
    "actual/actual" | "actual/365" | "actual/360" | "30/360" | "30e/360";

export type Frequency =
    "weekly" | "monthly" | "quarterly" | "semiannual" | "annual";

export interface ScheduleOptions extends BusinessDayOptions {
    /** Business day convention for each generated date. Defaults to `modifiedFollowing`. */
    convention?: BusinessDayConvention;
    /** Preserve end-of-month dates. Defaults to `true` when the start date is the last day of its month. */
    endOfMonth?: boolean;
}

export type DiffUnit =
    | "years"
    | "quarters"
    | "months"
    | "weeks"
    | "days"
    | "hours"
    | "minutes"
    | "seconds"
    | "milliseconds";
