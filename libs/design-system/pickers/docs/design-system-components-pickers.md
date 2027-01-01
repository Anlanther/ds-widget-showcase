# Design System Picker Components

The `@design-system/pickers` package exports the datepicker, inline calendar, and timepicker components.
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared component, density, and touch conventions.

## Public API

`src/index.ts` re-exports:

- `DsDatepicker` (`ds-datepicker`), `DsCalendar` (`ds-calendar`), and `DsTimepicker` (`ds-timepicker`).
- `DsDatepickerMode`: `"single" | "range"`.
- `DsDateRange`: readonly `start: string | null` and `end: string | null`, each an ISO date or `null`.
- `DsDatepickerValue`: `string | DsDateRange | null`.
- `DsTimeHourCycle`: `"h23" | "h12"`.

Internal adapters in `datepicker/utils/datepicker.utils.ts` are not re-exported; they normalize values, select ranges, format displays, and map `DateService.monthGrid(...)` days into cells.
All date parsing, arithmetic, comparison, formatting, month grids, and weekday labels use `DateService`; do not use native Date APIs or `DatePipe` in picker TypeScript code.

```ts
import { DsCalendar, DsDatepicker, DsTimepicker } from "@design-system/pickers";
```

## Mobile and touch behavior

- Picker actions and day buttons use `--ds-touch-target-min` hit areas on coarse pointers, and datepicker panels scroll internally when needed.
- Timepicker selects use `ds.form-text-size`, rendering at least `--ds-form-font-size-min` (`16px`) on coarse pointers and below `sm`.
- Both overlay panels cap to the viewport with a `dvh` fallback, reposition with the overlay service on `visualViewport` changes, and keep focus trapping and restoration.
- Day cell and action hover styling is gated behind `hover: hover`, while selected and active states remain visible on touch.

## Shared trigger inputs and outputs

`ds-datepicker` and `ds-timepicker` share these control conventions.

- `label`, `hint`, `error`, `ariaLabel` (`string | undefined`, default `undefined`): visible label, helper and error messages wired through `aria-labelledby` and `aria-describedby`, and accessible fallback label when no visible `label` is set. An `error` marks the control invalid.
- `placeholder`: datepicker `string | undefined`, defaulting to `Select date` or `Select date range` by mode; timepicker `string`, defaulting to `Select time`. Shown when empty.
- `size` (`DsSize | undefined`, default `undefined`): inherits surrounding density when omitted and sets `data-ds-density` on the host.
- `disabled`, `readonly`, `required`, `invalid`, `clearable` (`boolean`, default `false`): `disabled` disables interaction; `readonly` blocks opening, changing, and clearing; `required` renders a label asterisk and sets `aria-required`; `invalid` marks the control invalid independently of `error`; `clearable` shows clear controls when a selection exists.
- `name`, `id` (`string | undefined`, default `undefined`): native `name` attribute and trigger id, generated when omitted.
- Outputs: `changed` emits `DsDatepickerValue` (datepicker) or `string | null` (timepicker) on commit or clear; `cleared`, `opened`, `closed` (`void`); `focused`, `blurred` (`FocusEvent`, blur marks touched).

Both implement `ControlValueAccessor` and combine `setDisabledState` with `disabled`.
Triggers are buttons with `role="combobox"`, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `aria-invalid`, `aria-required`, `aria-readonly`, and `aria-describedby`; clicking toggles unless disabled or readonly, and Arrow Down opens when not disabled.
Overlays anchor at `placement: "bottom-start"` with focus trap and restoration, close on Escape and outside pointer events, and expose a dialog labelled by `dialogLabel`.

## Components

### `ds-datepicker`

Date picker that implements `ControlValueAccessor`, supports single date and date range modes, and opens a calendar dialog overlay through `DsOverlayService`.
Internally it composes `DsDatepickerTrigger`, `DsDatepickerContent`, `DsDatepickerPanel`, and `DsDatepickerCalendar`; only `DsDatepicker` and the value types are exported.

#### When to use

- Use for form fields where users pick one date or a date range from a dialog calendar.

Inputs beyond the shared trigger inputs:

- `value` (`DsDatepickerValue`, two-way, default `null`): supports `[(value)]` and Angular forms.
- `open` (`boolean`, two-way, default `false`): supports `[(open)]`.
- `mode` (`DsDatepickerMode`, default `single`): `range` selects a start and end date.
- `min`, `max` (`string | undefined`): minimum and maximum selectable ISO dates; outside days are disabled.
- `firstDayOfWeek` (`number`, default `0`): normalized to `0` through `6` to order weekday columns.
- `locale` (`string | undefined`): locale for localized month, weekday, and date labels.
- `closeOnSelect` (`boolean`, default `true`): closes the overlay after selection completes.
- `dialogLabel`, `clearLabel`, `todayLabel`, `doneLabel` (`string`): `Choose date`, `Clear date`, `Today`, `Done`; dialog label, clear control label and footer action, and footer action texts.
- `previousYearLabel`, `previousMonthLabel`, `nextMonthLabel`, `nextYearLabel` (`string`): `Previous year`, `Previous month`, `Next month`, `Next year`; navigation button labels.

Form control behavior:

- `writeValue` normalizes ISO strings or `Date` instances through `normalizeDateInput`, producing `null` for invalid input; in `range` mode it also accepts a `[start, end]` array or an object with `start` and `end`, producing a `DsDateRange` or `null`.
- Commits call `onChange` and `onTouched` and emit `changed`; clearing emits `changed` with `null` and `cleared`, closes the overlay, and focuses the trigger.

Interaction and selection behavior:

- The control and calendar panel cap at `min(calc(var(--ds-size-base) * 14), 100%)` with the viewport cap on the panel.
- Opening moves the view to the selected date or today and focuses the selected candidate.
- Selecting a day outside the displayed month switches the view to that day's month.
- In `single` mode, selecting a day commits and closes when `closeOnSelect` is `true`.
- In `range` mode, the first selection sets `start`; a second sets `end`; selecting earlier than `start` makes it the new `start` and the previous `start` the `end`; the overlay closes after the end date when `closeOnSelect` is `true`.
- Hovering while only a range start is selected previews the range through `pointerenter`.
- The clear button appears when `clearable`, a selection exists, and the control is neither disabled nor readonly.
- Footer: Today, optional Clear when `clearable` and a selection exists, and Done; Today is disabled while disabled or readonly and does nothing when today is outside `min` or `max`; Done closes the overlay and focuses the trigger.

Accessibility and keyboard behavior:

- The month heading uses `aria-live="polite"`; previous/next year and month buttons are `ds-icon-button` instances.
- The calendar is a `table` with `role="grid"`, weekday header cells with `abbr` and title text, and roving `tabindex` across day buttons.
- Day buttons set `aria-selected`, `aria-current="date"` on today, `aria-label` from the localized long date, and disabled outside `min` and `max`.
- Arrow Left/Right move one day, Arrow Up/Down move one week, and Home/End move to the week start/end honoring `firstDayOfWeek`; Page Up/Down move one month, or one year with Shift.
- Keyboard navigation skips focus movement onto disabled days, and the overlay service restores focus to the trigger on close.

### `ds-calendar`

Inline calendar that implements `ControlValueAccessor`, supports single date and date range modes, and reuses the datepicker calendar grid and `DateService`-based month model without opening an overlay.

#### When to use

- Use when the calendar should remain visible inline in a page or panel rather than opening from a form field.

Inputs and outputs:

- `value` (`DsDatepickerValue`, two-way, default `null`): supports `[(value)]` and Angular forms.
- `mode` (`DsDatepickerMode`, default `single`): `range` selects a start and end date.
- `min`, `max` (`string | undefined`): minimum and maximum selectable ISO dates.
- `firstDayOfWeek` (`number`, default `0`): normalized to `0` through `6` to order weekday columns.
- `locale` (`string | undefined`): locale for localized labels.
- `disabled`, `readonly`, `required`, `invalid` (`boolean`, default `false`): form states, with readonly blocking navigation and selection.
- `clearable` (`boolean`, default `true`): renders the clear footer action when a selection exists.
- `size` (`DsSize | undefined`): inherits surrounding density when omitted.
- `ariaLabel` (`string`, default `Calendar`): grid accessible label.
- `todayLabel`, `clearLabel` (`string`): `Today`, `Clear date`; footer action labels.
- `previousYearLabel`, `previousMonthLabel`, `nextMonthLabel`, `nextYearLabel` (`string`): `Previous year`, `Previous month`, `Next month`, `Next year`; navigation labels.
- Output `changed` (`DsDatepickerValue`): emitted when the value is committed or cleared.
- Output `cleared` (`void`): emitted when the value is cleared.

Month navigation, footer actions, range hover preview, endpoint ordering, roving tabindex, arrow-key movement, Home and End, Page Up and Page Down, and Shift-modified year movement reuse the datepicker calendar behavior.

### `ds-timepicker`

Time picker that implements `ControlValueAccessor` and opens a time selection dialog with hour, minute, and optional second selects through `DsOverlayService`.

#### When to use

- Use for form fields that require choosing a time of day.

Inputs beyond the shared trigger inputs:

- `value` (`string | null`, two-way, default `null`): supports `[(value)]` and Angular forms.
- `open` (`boolean`, two-way, default `false`): supports `[(open)]`.
- `showSeconds` (`boolean`, default `false`): includes a seconds select and seconds in formatted values.
- `hourCycle` (`DsTimeHourCycle`, default `h23`): `h12` displays a 12-hour time with an AM or PM suffix.
- `hourLabel`, `minuteLabel`, `secondLabel` (`string`): `Hour`, `Minute`, `Second`; visible and accessible labels for the selects.
- `dialogLabel`, `nowLabel`, `doneLabel`, `clearLabel` (`string`): `Select time`, `Now`, `Done`, `Clear time`; dialog label and footer and clear action texts.

Form control and interaction behavior:

- `writeValue` normalizes values to zero-padded time strings, and empty or falsy input sets `null`.
- Input parses `HH:mm` or `HH:mm:ss`, clamping hours to `0` through `23` and minutes and seconds to `0` through `59`; malformed input parses as `00:00`.
- Displayed values include seconds only when `showSeconds` is `true`; `h23` shows zero-padded 24-hour time and `h12` shows 12-hour time with an AM or PM suffix.
- Changing any select clamps the value, updates the two-way `value`, calls `onChange` and `onTouched`, and emits `changed`.
- The dialog renders hour options `0` through `23`, minute options `0` through `59`, and second options `0` through `59` when `showSeconds` is `true`.
- The Now action selects the current local time from `DateService.now()` when not disabled or readonly.
- The clear button appears when `clearable`, a value exists, and the control is neither disabled nor readonly; clearing emits `changed` with `null` and `cleared`, closes the overlay, and focuses the trigger.
- Footer: Now, optional Clear when `clearable` and a value exists, and Done; Done closes the overlay and focuses the trigger.
- The panel is a dialog with `aria-label` from `dialogLabel`; each select is wrapped in a label with its field label and sets `aria-label` from the matching label input; the hour select has `autofocus`.
