# Date Service

`date-service` (`@date-service/date-service`) is a publishable Nx library of stateless date utilities built on Luxon.
It exports a single `DateService` class whose methods are all static, plus option and convention types.
The library covers general calendar operations such as month grids and localized weekday labels plus financial date needs such as business days, holiday calendars, tenors, schedules, and day count fractions.

## Workspace usage rule

All date and time logic in `apps/`, `libs/`, `tools/`, `tests/`, and `reference-components/` goes through `DateService` from `@date-service/date-service`.
Do not use `new Date()`, `Date.now()`, `Date.parse()`, `Date.UTC()`, `Intl.DateTimeFormat`, native date formatting methods, or direct `luxon` imports outside this library.
Angular `DatePipe` is allowed only in component templates; prefer the shared `dsDate` pipe from `@design-system/pipes` when formatting through `DateService`.
Use `DateService.nowMillis()` for numeric epoch timestamps and `DateService.nowISO()` or `DateService.toISOString()` for UTC ISO strings ending in `Z`.
Add missing date helpers to this library instead of implementing date logic in feature code.

## Usage

Install the peer dependency `luxon` alongside the package.

```sh
npm install luxon @date-service/date-service
```

```ts
import { DateService } from "@date-service/date-service";

const settlement = DateService.adjustBusinessDay("2024-08-31", {
    convention: "modifiedFollowing",
});
const maturity = DateService.addTenor(settlement, "6M", {
    convention: "modifiedFollowing",
});
const fraction = DateService.dayCountFraction(
    settlement,
    maturity,
    "actual/360",
);
```

## Inputs and return values

`DateInput` accepts a Luxon `DateTime`, a JavaScript `Date`, a Unix timestamp in milliseconds, or a date string.
Date strings are parsed as ISO 8601 first, then RFC 2822, HTTP, and SQL formats, unless `parse` receives an explicit `format`.
`parse` returns an invalid `DateTime` for unparseable input, and `isValid` reports validity without throwing.
Most methods return a Luxon `DateTime`, which is immutable.
`DateTime` inputs preserve their zone, while string inputs use the local zone unless a `zone` option is supplied.
`toZone` and `toLocal` change the zone while preserving the instant.
Numeric methods that work on calendar dates accept a `zone` option to resolve both dates in the same zone.

## Basic API

Creation and conversion:

- `now(zone?)`, `today(zone?)`, `todayISO(zone?)`
- `fromParts(year, month, day, options?)` creates a date from calendar parts using 1-based months.
- `parse(value, options?)`, `parseISODate(value, options?)`, `isValid(value, options?)`
- `parseISODate` accepts only strict `yyyy-MM-dd` calendar dates and returns an invalid `DateTime` otherwise.
- `toZone(value, zone)`, `toLocal(value)`, `toJSDate(value, options?)`, `toMillis(value)`
- `nowMillis()`, `nowISO()`
- `toISO(value, options?)`, `toISODate(value, options?)`, `toISOString(value)`, `format(value, format, options?)`, `toLocaleString(value, intlOptions, options?)`, `toLocaleDateString(value, intlOptions?, options?)`, `toLocaleTimeString(value, intlOptions?, options?)`
- `toISOString()` returns UTC ISO 8601 with a trailing `Z`, matching `new Date().toISOString()` and the mock fixture timestamp format.
- `nowISO()` returns the current instant in the same UTC `Z` format, and `nowMillis()` returns the current epoch milliseconds.

Comparison:

- `isBefore`, `isAfter`, `isSame`, `compare`
- `isSameDay`, `isSameMonth`, `isSameYear`, `isSameQuarter`
- `min`, `max`, `clamp`

Arithmetic and boundaries:

- `addDays`, `addWeeks`, `addMonths`, `addQuarters`, `addYears`
- `startOfDay`, `endOfDay`, `startOfWeek`, `endOfWeek`
- `startOfMonth`, `endOfMonth`, `startOfQuarter`, `endOfQuarter`
- `startOfYear`, `endOfYear`
- `startOfWeek` defaults to Monday and accepts `weekStartsOn`.
- `addMonths` clamps day overflow and accepts `endOfMonth` to snap to the last day of the target month.

Inspection:

- `daysInMonth`, `daysInYear`, `isLeapYear`
- `isStartOfMonth`, `isEndOfMonth`
- `isoWeekday`, `isoWeekNumber`, `quarter`
- `isWeekend`, `isWeekday` with configurable `weekendDays` (default Saturday and Sunday)
- `weekdayLabels(options?)` returns localized short and long weekday labels ordered from `weekStartsOn` (default Monday).

Differences and ranges:

- `diff(start, end, unit)` wraps Luxon unit differences and may return fractional values.
- `diffInDays`, `diffInWeeks`, `diffInMonths`, `diffInYears` return whole calendar units, signed with positive when `end` is after `start`.
- `diffInDays` counts calendar days and ignores time of day, so DST transitions do not skew the count.
- `diffInMonths` treats two last days of their months as one full month.
- `eachDay(start, end)` returns every day in the range, inclusive, at the start of each day.
- `monthGrid(value, options?)` returns the six-week calendar grid for the month containing the date, starting at `weekStartsOn`; each `MonthGridDay` reports its `date` and `inMonth`, and `weekCount` changes the number of week rows.

## Financial API

Business days and holidays:

- All business day methods accept `weekendDays` and `holidays` options through `BusinessDayOptions`.
- Holidays are matched by calendar date in the relevant zone.
- `isBusinessDay`, `isHoliday`
- `nextBusinessDay`, `previousBusinessDay` find the first business day strictly after or before a date.
- `adjustBusinessDay(value, { convention })` supports `following`, `preceding`, `modifiedFollowing`, `modifiedPreceding`, and `none`.
- `modifiedFollowing` and `modifiedPreceding` roll away from a month boundary when the normal roll would cross it.
- `addBusinessDays` and `subtractBusinessDays` accept integer amounts and preserve the time of day.
- `businessDaysBetween(start, end)` counts business days in `(start, end]` and returns a signed count for reversed inputs.
- `businessDaysInRange(start, end)` counts business days inclusively and rejects a reversed range.
- `firstBusinessDayOfMonth`, `lastBusinessDayOfMonth` throw when a month contains no business day.

Tenors and schedules:

- `addTenor(value, tenor, options?)` supports `D`, `W`, `M`, and `Y` tokens, including combinations such as `1Y6M` and negative tenors.
- Tenor options include `endOfMonth` for month or year tenors and `convention` for business day adjustment.
- `generateSchedule(start, end, frequency, options?)` supports `weekly`, `monthly`, `quarterly`, `semiannual`, and `annual` frequencies.
- Generated dates include `start` and `end`, preserve the start day without drift, and default to `modifiedFollowing`.
- Month-based schedules preserve end-of-month when the start date is the last day of its month, unless `endOfMonth` overrides it.

Day count fractions:

- `dayCountFraction(start, end, convention)` and `yearFraction` return a signed year fraction, positive when `end` is after `start`.
- Supported conventions are `actual/actual` (ISDA, split by calendar year), `actual/365`, `actual/360`, `30/360` (US bond basis), and `30e/360` (Eurobond).
- `actual/actual` sums days in each calendar year divided by that year's length.
- `30/360` adjusts day 31 to 30, adjusts an end day of 31 when the start day is 30 or 31, and applies the US last-day-of-February rules.
- `30e/360` adjusts both day 31 values to 30 without February special cases.

## Errors and invalid dates

Basic conversion and calendar helpers follow Luxon behavior: invalid inputs produce invalid `DateTime` values, `null`, `NaN`, `false`, or an empty month grid.
Financial calculations that require valid dates throw `RangeError` for invalid dates, non-integer business day amounts, or reversed ranges.
`monthGrid` throws `RangeError` for a non-integer or non-positive `weekCount`.
Business day operations throw when every weekday is configured as a weekend or when no business day can be found.
