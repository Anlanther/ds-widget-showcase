import type { DateTime } from "luxon";
import type {
    DateInput,
    DateOptions,
    DayCountConvention,
    Frequency,
    ScheduleOptions,
    TenorOptions,
} from "./date-service.types";
import { BusinessDayDateService } from "./internal/business-day-date-service";
import { computeDayCountFraction } from "./internal/day-count";
import {
    adjustBusinessDayWith,
    assertBusinessDayPossible,
    buildHolidaySet,
    calendarDayNumber,
    getEffectiveZone,
    normalizeWeekendDays,
    requireValid,
    resolveDateTime,
    resolvePair,
} from "./internal/helpers";
import { parseTenor } from "./internal/tenor";

const MONTH_STEPS: Record<Exclude<Frequency, "weekly">, number> = {
    monthly: 1,
    quarterly: 3,
    semiannual: 6,
    annual: 12,
};

/**
 * Stateless date utilities built on Luxon.
 * All methods are static so the class can be used without dependency injection.
 */
export class DateService extends BusinessDayDateService {
    private constructor() {
        super();
    }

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
