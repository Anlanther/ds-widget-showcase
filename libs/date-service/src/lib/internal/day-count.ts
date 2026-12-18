import type { DateTime } from "luxon";
import type { DayCountConvention } from "../date-service.types";
import {
    calendarDayNumber,
    daysInMonthNumber,
    daysInYearNumber,
    utcDayNumber,
} from "./helpers";

export function computeDayCountFraction(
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
