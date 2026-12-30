# Design System Picker Components

The `@design-system/pickers` package exports the datepicker, inline calendar, and timepicker components.
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

## Public API

`src/index.ts` re-exports the following public symbols:

- `DsDatepicker` - date picker component (`ds-datepicker`).
- `DsDatepickerMode` - mode type `"single" | "range"`.
- `DsDateRange` - range value interface.
- `DsDatepickerValue` - value type `string | DsDateRange | null`.
- `DsCalendar` - inline calendar component (`ds-calendar`).
- `DsTimepicker` - time picker component (`ds-timepicker`).
- `DsTimeHourCycle` - hour cycle type `"h23" | "h12"`.

The picker adapters in `datepicker.utils.ts` handle value normalization, range selection, display formatting, and mapping `DateService.monthGrid(...)` days into calendar cells; they are internal and not re-exported by the package.
All date parsing, arithmetic, comparison, formatting, month grid, and weekday label generation in the picker components uses `DateService`; do not use native Date APIs or `DatePipe` in picker TypeScript code.

```ts
import { DsCalendar, DsDatepicker, DsTimepicker } from "@design-system/pickers";
```

## Mobile and touch behavior

- Datepicker, inline calendar, and timepicker actions use touch-sized hit areas on coarse pointers.
- Datepicker and inline calendar day buttons expand to the touch target minimum on coarse pointers, and datepicker panels scroll internally when needed.
- Timepicker hour, minute, and second selects use `ds.form-text-size`, so they render at least `--ds-form-font-size-min` (`16px`) on coarse pointers and below `sm`.
- Both picker panels are capped to the viewport with a `dvh` fallback, reposition with the overlay service on `visualViewport` changes, and keep focus trapping and focus restoration on touch devices.
- Hover styling for day cells and picker actions is gated behind `hover: hover`, while selected and active states remain visible on touch.

## Components

### `ds-datepicker`

Date picker that implements `ControlValueAccessor`, supports single date and date range modes, and opens a calendar dialog overlay through `DsOverlayService`.
Internally it composes `DsDatepickerTrigger` for the label, trigger control, clear button, and messages, `DsDatepickerContent` for overlay session state, and `DsDatepickerPanel` with `DsDatepickerCalendar` for the overlay header, footer, and month grid; only `DsDatepicker` and the value types are exported from the package.

`DsDatepickerMode` is `"single" | "range"`.
`DsDateRange` has the readonly fields `start: string | null` and `end: string | null`, each holding an ISO date string or `null`.
`DsDatepickerValue` is `string | DsDateRange | null`.

| Kind   | Name                 | Type                          | Notes                                                                                   |
| ------ | -------------------- | ----------------------------- | --------------------------------------------------------------------------------------- |
| Input  | `value`              | `DsDatepickerValue` (two-way) | Default `null`; supports `[(value)]` and Angular forms.                                 |
| Input  | `open`               | `boolean` (two-way)           | Default `false`; supports `[(open)]`.                                                   |
| Input  | `mode`               | `DsDatepickerMode`            | Default `single`; `single` selects one date, `range` selects a start and end date.      |
| Input  | `label`              | `string \| undefined`         | Visible label; linked through `aria-labelledby` when present.                           |
| Input  | `hint`               | `string \| undefined`         | Helper text linked through `aria-describedby` when no error is shown.                   |
| Input  | `error`              | `string \| undefined`         | Error text; marks the control invalid and links through `aria-describedby`.             |
| Input  | `placeholder`        | `string \| undefined`         | Trigger text when empty; defaults to `Select date` or `Select date range` per mode.     |
| Input  | `size`               | `DsSize`                      | Inherits surrounding density when omitted; sets `data-ds-density` on the host.          |
| Input  | `disabled`           | `boolean`                     | Default `false`; disables the trigger and interaction.                                  |
| Input  | `readonly`           | `boolean`                     | Default `false`; blocks opening, selecting, and clearing.                               |
| Input  | `required`           | `boolean`                     | Default `false`; shows an asterisk in the label and sets `aria-required`.               |
| Input  | `invalid`            | `boolean`                     | Default `false`; marks the control invalid independently of `error`.                    |
| Input  | `clearable`          | `boolean`                     | Default `false`; shows clear controls when a selection exists.                          |
| Input  | `name`               | `string \| undefined`         | Optional native `name` attribute on the trigger button.                                 |
| Input  | `id`                 | `string \| undefined`         | Trigger id; generated when omitted.                                                     |
| Input  | `ariaLabel`          | `string \| undefined`         | Fallback accessible label when no visible `label` is provided.                          |
| Input  | `min`                | `string \| undefined`         | Minimum selectable date, normalized from an ISO date string; earlier days are disabled. |
| Input  | `max`                | `string \| undefined`         | Maximum selectable date, normalized from an ISO date string; later days are disabled.   |
| Input  | `firstDayOfWeek`     | `number`                      | Default `0`; normalized to `0` through `6` to order weekday columns.                    |
| Input  | `locale`             | `string \| undefined`         | Locale used for localized month, weekday, and date labels.                              |
| Input  | `closeOnSelect`      | `boolean`                     | Default `true`; closes the overlay after selection completes.                           |
| Input  | `dialogLabel`        | `string`                      | Default `Choose date`; accessible label for the calendar dialog.                        |
| Input  | `clearLabel`         | `string`                      | Default `Clear date`; accessible label and footer clear action text.                    |
| Input  | `todayLabel`         | `string`                      | Default `Today`; footer action text.                                                    |
| Input  | `doneLabel`          | `string`                      | Default `Done`; footer action text.                                                     |
| Input  | `previousYearLabel`  | `string`                      | Default `Previous year`; accessible label for the previous year button.                 |
| Input  | `previousMonthLabel` | `string`                      | Default `Previous month`; accessible label for the previous month button.               |
| Input  | `nextMonthLabel`     | `string`                      | Default `Next month`; accessible label for the next month button.                       |
| Input  | `nextYearLabel`      | `string`                      | Default `Next year`; accessible label for the next year button.                         |
| Output | `changed`            | `DsDatepickerValue`           | Emitted when the value is committed or cleared.                                         |
| Output | `cleared`            | `void`                        | Emitted when the value is cleared.                                                      |
| Output | `opened`             | `void`                        | Emitted when the overlay opens.                                                         |
| Output | `closed`             | `void`                        | Emitted when the overlay closes.                                                        |
| Output | `focused`            | `FocusEvent`                  | Emitted when the trigger receives focus.                                                |
| Output | `blurred`            | `FocusEvent`                  | Emitted when the trigger loses focus.                                                   |

Form control behavior:

- `writeValue` normalizes single values through `normalizeDateInput`, accepting ISO strings or `Date` instances and producing `null` for invalid input.
- In `range` mode, `writeValue` accepts a `[start, end]` array, a single date string, or an object with `start` and `end`, and produces a `DsDateRange` or `null`.
- `setDisabledState` is combined with the `disabled` input, so either source disables the control.
- Value commits call `onChange` and `onTouched` and emit `changed`.
- The trigger emits `blurred` and calls `onTouched` on blur, and emits `focused` on focus.

Interaction and selection behavior:

- Clicking the trigger toggles the overlay unless the control is disabled or readonly.
- Pressing Arrow Down on the trigger opens the overlay when not disabled.
- The control and calendar panel are capped at `min(calc(var(--ds-size-base) * 14), 100%)` (with the viewport cap on the panel), so the datepicker keeps a form-control width instead of stretching to the container or screen.
- The overlay is anchored below the control with `placement: "bottom-start"`, matches the anchor width up to the panel cap, traps focus, restores focus, closes on Escape, and closes on outside pointer events.
- Opening moves the view to the selected date when present or otherwise to today, and focuses the selected candidate.
- In `single` mode, selecting a day commits the date and closes the overlay when `closeOnSelect` is `true`.
- In `range` mode, the first selection sets `start`, a second selection sets `end`, and a selection earlier than `start` becomes the new `start` with the previous `start` as `end`.
- Hovering while a range start is selected previews the range through `pointerenter`.
- The range overlay closes after the end date is selected when `closeOnSelect` is `true`.
- The clear button appears when `clearable`, a selection exists, and the control is neither disabled nor readonly; clearing emits `changed` with `null` and `cleared`, closes the overlay, and returns focus to the trigger.
- The footer contains Today, an optional Clear action when `clearable` and a selection exists, and Done; Today is disabled while disabled or readonly and does nothing when today is outside `min` or `max`.
- Selecting a day outside the displayed month switches the view to that day's month.

Accessibility and keyboard behavior:

- The trigger is a button with `role="combobox"`, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `aria-invalid`, `aria-required`, `aria-readonly`, and `aria-describedby`.
- The panel is a dialog with `aria-label` from `dialogLabel`, and the month heading uses `aria-live="polite"`.
- Navigation buttons are `ds-icon-button` instances for previous year, previous month, next month, and next year.
- The calendar is a `table` with `role="grid"`, weekday header cells with `abbr` and title text, and roving `tabindex` across day buttons.
- Day buttons set `aria-selected` on selected dates, `aria-current="date"` on today, `aria-label` from the localized long date, and disabled state outside `min` and `max`.
- Arrow Left and Arrow Right move by one day, Arrow Up and Arrow Down move by one week, and Home and End move to the start and end of the week honoring `firstDayOfWeek`.
- Page Up and Page Down move by one month, and with Shift they move by one year.
- Keyboard navigation skips focus movement when the target day is disabled.
- The trigger, clear button, and icon controls are wired through the overlay service, which restores focus to the trigger on close.

### `ds-calendar`

Inline calendar that implements `ControlValueAccessor`, supports single date and date range modes, and reuses the datepicker calendar grid and `DateService`-based month model without opening an overlay.

| Kind   | Name                                                       | Type                          | Notes                                                                              |
| ------ | ---------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------- |
| Input  | `value`                                                    | `DsDatepickerValue` (two-way) | Default `null`; supports `[(value)]` and Angular forms.                            |
| Input  | `mode`                                                     | `DsDatepickerMode`            | Default `single`; `single` selects one date, `range` selects a start and end date. |
| Input  | `min`, `max`                                               | `string \| undefined`         | Minimum and maximum selectable ISO dates.                                          |
| Input  | `firstDayOfWeek`                                           | `number`                      | Default `0`; normalized to `0` through `6` to order weekday columns.               |
| Input  | `locale`                                                   | `string \| undefined`         | Locale used for localized month, weekday, and date labels.                         |
| Input  | `disabled`, `readonly`, `required`, `invalid`              | `boolean`                     | Form states; readonly blocks navigation and selection changes.                     |
| Input  | `clearable`                                                | `boolean`                     | Default `true`; renders the clear footer action when a selection exists.           |
| Input  | `size`                                                     | `DsSize \| undefined`         | Inherits surrounding density when omitted.                                         |
| Input  | `ariaLabel`, `todayLabel`, `clearLabel`, navigation labels | `string`                      | Accessible and visible labels.                                                     |
| Output | `changed`                                                  | `DsDatepickerValue`           | Emitted when the value is committed or cleared.                                    |
| Output | `cleared`                                                  | `void`                        | Emitted when the value is cleared.                                                 |

Month navigation, footer actions, range hover preview, endpoint ordering, roving tabindex, arrow-key movement, Home and End, Page Up and Page Down, and Shift-modified year movement reuse the datepicker calendar behavior. All date logic uses `DateService`.

### `ds-timepicker`

Time picker that implements `ControlValueAccessor` and opens a time selection dialog with hour, minute, and optional second selects through `DsOverlayService`.

`DsTimeHourCycle` is `"h23" | "h12"`.

| Kind   | Name          | Type                       | Notes                                                                          |
| ------ | ------------- | -------------------------- | ------------------------------------------------------------------------------ |
| Input  | `value`       | `string \| null` (two-way) | Default `null`; supports `[(value)]` and Angular forms.                        |
| Input  | `open`        | `boolean` (two-way)        | Default `false`; supports `[(open)]`.                                          |
| Input  | `label`       | `string \| undefined`      | Visible label; linked through `aria-labelledby` when present.                  |
| Input  | `hint`        | `string \| undefined`      | Helper text linked through `aria-describedby` when no error is shown.          |
| Input  | `error`       | `string \| undefined`      | Error text; marks the control invalid and links through `aria-describedby`.    |
| Input  | `placeholder` | `string`                   | Default `Select time`; trigger text when empty.                                |
| Input  | `size`        | `DsSize`                   | Inherits surrounding density when omitted; sets `data-ds-density` on the host. |
| Input  | `disabled`    | `boolean`                  | Default `false`; disables the trigger and interaction.                         |
| Input  | `readonly`    | `boolean`                  | Default `false`; blocks opening, updating, and clearing.                       |
| Input  | `required`    | `boolean`                  | Default `false`; shows an asterisk in the label and sets `aria-required`.      |
| Input  | `invalid`     | `boolean`                  | Default `false`; marks the control invalid independently of `error`.           |
| Input  | `clearable`   | `boolean`                  | Default `false`; shows clear controls when a value exists.                     |
| Input  | `name`        | `string \| undefined`      | Optional native `name` attribute on the trigger button.                        |
| Input  | `id`          | `string \| undefined`      | Trigger id; generated when omitted.                                            |
| Input  | `ariaLabel`   | `string \| undefined`      | Fallback accessible label when no visible `label` is provided.                 |
| Input  | `showSeconds` | `boolean`                  | Default `false`; includes a seconds select and seconds in formatted values.    |
| Input  | `hourCycle`   | `DsTimeHourCycle`          | Default `h23`; `h12` displays a 12-hour time with an AM or PM suffix.          |
| Input  | `hourLabel`   | `string`                   | Default `Hour`; visible label and accessible name for the hour select.         |
| Input  | `minuteLabel` | `string`                   | Default `Minute`; visible label and accessible name for the minute select.     |
| Input  | `secondLabel` | `string`                   | Default `Second`; visible label and accessible name for the second select.     |
| Input  | `dialogLabel` | `string`                   | Default `Select time`; accessible label for the time dialog.                   |
| Input  | `nowLabel`    | `string`                   | Default `Now`; footer action text.                                             |
| Input  | `doneLabel`   | `string`                   | Default `Done`; footer action text.                                            |
| Input  | `clearLabel`  | `string`                   | Default `Clear time`; accessible label and footer clear action text.           |
| Output | `changed`     | `string \| null`           | Emitted when the time changes or is cleared.                                   |
| Output | `cleared`     | `void`                     | Emitted when the value is cleared.                                             |
| Output | `opened`      | `void`                     | Emitted when the overlay opens.                                                |
| Output | `closed`      | `void`                     | Emitted when the overlay closes.                                               |
| Output | `focused`     | `FocusEvent`               | Emitted when the trigger receives focus.                                       |
| Output | `blurred`     | `FocusEvent`               | Emitted when the trigger loses focus.                                          |

Form control behavior:

- `writeValue` normalizes values to zero-padded time strings; empty or falsy input sets the model to `null`.
- Input is parsed from `HH:mm` or `HH:mm:ss` format, with values clamped to `0` through `23` for hours and `0` through `59` for minutes and seconds.
- Malformed time input parses as `00:00`.
- Displayed values include seconds only when `showSeconds` is `true`.
- `setDisabledState` is combined with the `disabled` input, so either source disables the control.
- Updates call `onChange` and `onTouched` and emit `changed`.
- The trigger emits `blurred` and calls `onTouched` on blur, and emits `focused` on focus.

Interaction behavior:

- Clicking the trigger toggles the overlay unless the control is disabled or readonly.
- Pressing Arrow Down on the trigger opens the overlay when not disabled.
- The overlay is anchored below the control with `placement: "bottom-start"`, matches the anchor width, traps focus, restores focus, closes on Escape, and closes on outside pointer events.
- The dialog renders hour options `0` through `23` and minute options `0` through `59`, plus second options `0` through `59` when `showSeconds` is `true`.
- Changing any select clamps the value, updates the two-way `value`, calls `onChange` and `onTouched`, and emits `changed`.
- The Now action selects the current local time from `DateService.now()` when the control is not disabled or readonly.
- The clear button appears when `clearable`, a value exists, and the control is neither disabled nor readonly; clearing emits `changed` with `null` and `cleared`, closes the overlay, and returns focus to the trigger.
- The footer contains Now, an optional Clear action when `clearable` and a value exists, and Done; Done closes the overlay and returns focus to the trigger.
- In `h23` mode the trigger displays zero-padded 24-hour time, while `h12` mode displays a 12-hour time with an AM or PM suffix.

Accessibility behavior:

- The trigger is a button with `role="combobox"`, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `aria-invalid`, `aria-required`, `aria-readonly`, and `aria-describedby`.
- The panel is a dialog with `aria-label` from `dialogLabel`.
- Each select is wrapped in a label with its visible field label and also sets `aria-label` from the matching label input.
- The hour select has `autofocus` when the dialog opens.
- The trigger name, label association, error, hint, required, readonly, and disabled states are reflected through ARIA attributes and the native `disabled` binding.
