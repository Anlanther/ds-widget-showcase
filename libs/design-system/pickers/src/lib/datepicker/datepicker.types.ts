export type DsDatepickerMode = "single" | "range";

export interface DsDateRange {
    readonly start: string | null;
    readonly end: string | null;
}

export type DsDatepickerValue = string | DsDateRange | null;

export interface DsMonthView {
    readonly year: number;
    /** Calendar month from 1 (January) to 12 (December). */
    readonly month: number;
}

export interface DsCalendarDay {
    readonly iso: string;
    readonly day: number;
    readonly inMonth: boolean;
}
