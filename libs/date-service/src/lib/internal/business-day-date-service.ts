import type { DateTime } from "luxon";
import type {
    AdjustBusinessDayOptions,
    BusinessDayOptions,
    DateInput,
} from "../date-service.types";
import { CalendarMathDateService } from "./calendar-math-date-service";
import {
    adjustBusinessDayWith,
    assertBusinessDayPossible,
    buildHolidaySet,
    calendarDayNumber,
    dayKey,
    getEffectiveZone,
    isBusinessDayDateTime,
    normalizeWeekendDays,
    requireValid,
    resolveDateTime,
    resolvePair,
    rollBusinessDay,
} from "./helpers";

/**
 * Holiday and business day inspection, adjustment, arithmetic, and ranges.
 */
export abstract class BusinessDayDateService extends CalendarMathDateService {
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
        return BusinessDayDateService.addBusinessDays(value, 1, options);
    }

    /**
     * First business day strictly before the given date. The result preserves the
     * time of day.
     */
    static previousBusinessDay(
        value: DateInput,
        options: BusinessDayOptions = {},
    ): DateTime {
        return BusinessDayDateService.addBusinessDays(value, -1, options);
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
        return BusinessDayDateService.addBusinessDays(value, -amount, options);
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
}
