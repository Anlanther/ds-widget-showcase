# Design System Form Controls

`@design-system/forms` input, toggle, choice, and slider controls.
See [design-system-components-forms.md](./design-system-components-forms.md) for shared conventions, mobile and touch behavior, and public symbols.

## `ds-input`

Text and numeric input that implements `ControlValueAccessor` for Angular forms.
`DsInputType` is `"text" | "email" | "password" | "search" | "number" | "url" | "tel"`.

| Kind   | Name           | Type                            | Notes                                                                                          |
| ------ | -------------- | ------------------------------- | ---------------------------------------------------------------------------------------------- |
| Input  | `label`        | `string \| undefined`           | Default `undefined`; visible label linked to the input and shows an asterisk when `required`.  |
| Input  | `hint`         | `string \| undefined`           | Default `undefined`; helper text linked with `aria-describedby` when no error is present.      |
| Input  | `error`        | `string \| undefined`           | Default `undefined`; sets `aria-invalid` and takes precedence for `aria-describedby`.          |
| Input  | `placeholder`  | `string \| undefined`           | Default `undefined`; native placeholder text.                                                  |
| Input  | `type`         | `DsInputType`                   | Default `text`.                                                                                |
| Input  | `name`         | `string \| undefined`           | Default `undefined`; native input name.                                                        |
| Input  | `id`           | `string \| undefined`           | Default `undefined`; generated when omitted.                                                   |
| Input  | `autocomplete` | `string \| undefined`           | Default `undefined`; native autocomplete attribute.                                            |
| Input  | `size`         | `DsSize \| undefined`           | Default `undefined`; inherits surrounding density when omitted.                                |
| Input  | `disabled`     | `boolean`                       | Default `false`; combined with the form disabled state.                                        |
| Input  | `readonly`     | `boolean`                       | Default `false`; native read-only state and blocks clearing.                                   |
| Input  | `required`     | `boolean`                       | Default `false`; sets native `required` and shows a visual asterisk.                           |
| Input  | `clearable`    | `boolean`                       | Default `false`; shows a clear button when the value is non-empty, enabled, and not read-only. |
| Input  | `prefixIcon`   | `string \| undefined`           | Default `undefined`; icon name before the input text.                                          |
| Input  | `suffixIcon`   | `string \| undefined`           | Default `undefined`; icon name after the input text.                                           |
| Input  | `ariaLabel`    | `string \| undefined`           | Default `undefined`; fallback label when no visible `label` is provided.                       |
| Input  | `maxlength`    | `number \| undefined`           | Default `undefined`; native max length.                                                        |
| Input  | `minlength`    | `number \| undefined`           | Default `undefined`; native min length.                                                        |
| Input  | `min`          | `string \| number \| undefined` | Default `undefined`; native min value.                                                         |
| Input  | `max`          | `string \| number \| undefined` | Default `undefined`; native max value.                                                         |
| Input  | `step`         | `string \| number \| undefined` | Default `undefined`; native step value.                                                        |
| Input  | `value`        | `string` (two-way)              | Default `""`; supports `[(value)]` and Angular forms.                                          |
| Output | `cleared`      | `void`                          | Emitted when the clear button is activated.                                                    |
| Output | `submitted`    | `string`                        | Emitted on Enter with the current value after preventing the default action.                   |
| Output | `focused`      | `FocusEvent`                    | Emitted on focus.                                                                              |
| Output | `blurred`      | `FocusEvent`                    | Emitted on blur.                                                                               |

Projection: no content projection slots.

`writeValue` normalizes `null` and `undefined` to `""`, and `setDisabledState` merges the form disabled state with `disabled`.
Input events update `value`, notify the form control, and emit `valueChange` through the model.
Blur marks the control touched and emits `blurred`.
The clear button is labelled `Clear input`, clears the value, notifies the form control and touched state, emits `cleared`, and focuses the input; it does nothing when `disabled` or `readonly`.
`prefixIcon` and `suffixIcon` render with `aria-hidden="true"`.
The error message sets `aria-invalid="true"`, and `aria-describedby` points only to the error when an error exists, otherwise to the hint when a hint exists.

## `ds-toggle`

Switch control that implements `ControlValueAccessor` and renders a `<button role="switch">` containing the shared `ds-switch-indicator` from `@design-system/ui`.
No exported supporting types.

| Kind   | Name          | Type                  | Notes                                                                    |
| ------ | ------------- | --------------------- | ------------------------------------------------------------------------ |
| Input  | `label`       | `string \| undefined` | Default `undefined`; visible label and switch accessible name.           |
| Input  | `description` | `string \| undefined` | Default `undefined`; supporting text linked with `aria-describedby`.     |
| Input  | `size`        | `DsSize \| undefined` | Default `undefined`; inherits surrounding density when omitted.          |
| Input  | `disabled`    | `boolean`             | Default `false`; combined with the form disabled state.                  |
| Input  | `name`        | `string \| undefined` | Default `undefined`; defined as an input but not rendered on the button. |
| Input  | `id`          | `string \| undefined` | Default `undefined`; switch id generated when omitted.                   |
| Input  | `ariaLabel`   | `string \| undefined` | Default `undefined`; fallback label when no visible `label` is provided. |
| Input  | `checked`     | `boolean` (two-way)   | Default `false`; supports `[(checked)]` and Angular forms.               |
| Output | `changed`     | `boolean`             | Emitted with the next checked state when the user toggles the switch.    |
| Output | `focused`     | `FocusEvent`          | Emitted on focus.                                                        |
| Output | `blurred`     | `FocusEvent`          | Emitted on blur.                                                         |

Projection: no content projection slots.

`writeValue` coerces nullish values with `Boolean`, and `setDisabledState` merges the form disabled state with `disabled`.
The button exposes `aria-checked`, uses `aria-labelledby` when `label` is present, and otherwise falls back to `aria-label` with `ariaLabel`.
Clicking toggles the value, notifies the form control, marks the control touched, and emits `changed`; clicks are ignored while disabled.
Native button keyboard activation provides Enter and Space handling.

## `ds-checkbox`

Checkbox that implements `ControlValueAccessor` and supports checked and indeterminate states.
No exported supporting types.

| Kind   | Name            | Type                  | Notes                                                                                               |
| ------ | --------------- | --------------------- | --------------------------------------------------------------------------------------------------- |
| Input  | `label`         | `string \| undefined` | Default `undefined`; visible label and accessible name source.                                      |
| Input  | `description`   | `string \| undefined` | Default `undefined`; supporting text linked with `aria-describedby` when no hint or error.          |
| Input  | `hint`          | `string \| undefined` | Default `undefined`; helper text linked with `aria-describedby` when no error.                      |
| Input  | `error`         | `string \| undefined` | Default `undefined`; error text; makes the control invalid and takes `aria-describedby` precedence. |
| Input  | `size`          | `DsSize \| undefined` | Default `undefined`; inherits surrounding density when omitted.                                     |
| Input  | `disabled`      | `boolean`             | Default `false`; combined with the form disabled state.                                             |
| Input  | `readonly`      | `boolean`             | Default `false`; sets `aria-readonly` and blocks changes.                                           |
| Input  | `required`      | `boolean`             | Default `false`; sets native `required` and shows a visual asterisk.                                |
| Input  | `invalid`       | `boolean`             | Default `false`; applies invalid styling and `aria-invalid` together with `error`.                  |
| Input  | `name`          | `string \| undefined` | Default `undefined`; native checkbox name.                                                          |
| Input  | `id`            | `string \| undefined` | Default `undefined`; checkbox id generated when omitted.                                            |
| Input  | `ariaLabel`     | `string \| undefined` | Default `undefined`; fallback label when no visible `label` is provided.                            |
| Input  | `checked`       | `boolean` (two-way)   | Default `false`; supports `[(checked)]` and Angular forms.                                          |
| Input  | `indeterminate` | `boolean` (two-way)   | Default `false`; supports `[(indeterminate)]`; sets the native indeterminate state.                 |
| Output | `changed`       | `boolean`             | Emitted with the next checked state when the user changes the checkbox.                             |
| Output | `focused`       | `FocusEvent`          | Emitted on focus.                                                                                   |
| Output | `blurred`       | `FocusEvent`          | Emitted on blur.                                                                                    |

Projection: no content projection slots.

`writeValue` coerces the value with `Boolean`, and `setDisabledState` merges the form disabled state with `disabled`.
A change event updates `checked`, clears `indeterminate`, notifies the form control and touched state, and emits `changed`.
Changes are reverted when `disabled` or `readonly`.
`aria-describedby` prefers the error, then the hint, then the description.
The visual box renders a dash when indeterminate and a check icon when checked and not indeterminate.

## `ds-radio-group`

Radio group that implements `ControlValueAccessor` and renders a `<fieldset>` with `role="radiogroup"`.
Supporting types:

- `DsRadioOption`: interface with `value: string`, `label: string`, optional `description: string`, and optional `disabled: boolean`.
- `DsRadioOrientation`: `"vertical" | "horizontal"`.

| Kind   | Name          | Type                       | Notes                                                                                        |
| ------ | ------------- | -------------------------- | -------------------------------------------------------------------------------------------- |
| Input  | `options`     | `readonly DsRadioOption[]` | Default `[]`.                                                                                |
| Input  | `value`       | `string \| null` (two-way) | Default `null`; supports `[(value)]` and Angular forms.                                      |
| Input  | `label`       | `string \| undefined`      | Default `undefined`; rendered as the fieldset legend and shows an asterisk when `required`.  |
| Input  | `hint`        | `string \| undefined`      | Default `undefined`; helper text linked with `aria-describedby` when no error is present.    |
| Input  | `error`       | `string \| undefined`      | Default `undefined`; error text; sets invalid state and takes `aria-describedby` precedence. |
| Input  | `name`        | `string \| undefined`      | Default `undefined`; radio group name, falling back to `id` and then a generated id.         |
| Input  | `id`          | `string \| undefined`      | Default `undefined`; used for the label id and as a fallback group name.                     |
| Input  | `ariaLabel`   | `string \| undefined`      | Default `undefined`; fallback label on the radiogroup when no visible `label` is provided.   |
| Input  | `orientation` | `DsRadioOrientation`       | Default `vertical`; exposed as `data-orientation`.                                           |
| Input  | `size`        | `DsSize \| undefined`      | Default `undefined`; inherits surrounding density when omitted.                              |
| Input  | `disabled`    | `boolean`                  | Default `false`; combined with the form disabled state and option-level `disabled`.          |
| Input  | `readonly`    | `boolean`                  | Default `false`; sets `aria-readonly` and blocks changes.                                    |
| Input  | `required`    | `boolean`                  | Default `false`; sets native `required` on radios and shows a visual asterisk.               |
| Input  | `invalid`     | `boolean`                  | Default `false`; applies invalid state together with `error`.                                |
| Output | `changed`     | `string \| null`           | Emitted with the selected option value when the user changes the selection.                  |
| Output | `focused`     | `FocusEvent`               | Emitted on focus.                                                                            |
| Output | `blurred`     | `FocusEvent`               | Emitted on blur.                                                                             |

Projection: no content projection slots.

`writeValue` normalizes nullish values to `null`, and `setDisabledState` merges the form disabled state with `disabled`.
Each option renders a native radio input named by the computed group name; individual options can be disabled through `DsRadioOption.disabled`.
A change sets `value`, notifies the form control and touched state, and emits `changed`.
Changes are reverted when the group or option is disabled, or when `readonly` is set.
`aria-invalid`, `aria-describedby`, and `aria-readonly` are applied to the fieldset and options as appropriate.

## `ds-button-toggle-group`

Group of selectable buttons that implements `ControlValueAccessor` in single or multiple selection mode.
Supporting types:

- `DsButtonToggleOption`: interface with `value: string`, `label: string`, optional `icon: string`, optional `disabled: boolean`, optional `ariaLabel: string`, and optional `testId: string`.
- `DsButtonToggleSelectionMode`: `"single" | "multiple"`.
- `DsButtonToggleValue`: `string | readonly string[] | null`.

| Kind   | Name            | Type                              | Notes                                                                                        |
| ------ | --------------- | --------------------------------- | -------------------------------------------------------------------------------------------- |
| Input  | `options`       | `readonly DsButtonToggleOption[]` | Default `[]`.                                                                                |
| Input  | `value`         | `DsButtonToggleValue` (two-way)   | Default `null`; supports `[(value)]` and Angular forms.                                      |
| Input  | `selectionMode` | `DsButtonToggleSelectionMode`     | Default `single`.                                                                            |
| Input  | `allowDeselect` | `boolean`                         | Default `true`; in single mode, whether clicking the selected option clears the value.       |
| Input  | `label`         | `string \| undefined`             | Default `undefined`; visible label and group label, with an asterisk when `required`.        |
| Input  | `hint`          | `string \| undefined`             | Default `undefined`; helper text linked with `aria-describedby` when no error is present.    |
| Input  | `error`         | `string \| undefined`             | Default `undefined`; error text; sets invalid state and takes `aria-describedby` precedence. |
| Input  | `ariaLabel`     | `string \| undefined`             | Default `undefined`; fallback label on the group when no visible `label` is provided.        |
| Input  | `orientation`   | `"horizontal" \| "vertical"`      | Default `horizontal`; exposed as `data-orientation`.                                         |
| Input  | `size`          | `DsSize \| undefined`             | Default `undefined`; inherits surrounding density when omitted.                              |
| Input  | `disabled`      | `boolean`                         | Default `false`; combined with the form disabled state and option-level `disabled`.          |
| Input  | `readonly`      | `boolean`                         | Default `false`; blocks option selection.                                                    |
| Input  | `required`      | `boolean`                         | Default `false`; shows a visual asterisk on the label.                                       |
| Input  | `invalid`       | `boolean`                         | Default `false`; applies invalid state together with `error`.                                |
| Input  | `fullWidth`     | `boolean`                         | Default `false`; exposes `data-full-width="true"` when true.                                 |
| Output | `changed`       | `DsButtonToggleValue`             | Emitted with the next value when a selection changes.                                        |
| Output | `focused`       | `FocusEvent`                      | Emitted when a button receives focus.                                                        |
| Output | `blurred`       | `FocusEvent`                      | Emitted when a button loses focus.                                                           |

Projection: no content projection slots.

`writeValue` copies array values, accepts string values, and normalizes any other value to `null`; `setDisabledState` merges the form disabled state with `disabled`.
Use `ds-button-toggle-group` for a mutually exclusive local mode or presentation choice inside one widget or toolbar where the destination does not change and the state is component-local, such as the Core Grid editable and server-paged modes.
Do not use it for navigable page sections; use `ds-tabs` for peer destinations, `ds-button` for command actions, and filter controls for narrowing data; see [design-system.md](../../../../docs/design-system.md#choosing-tabs-buttons-and-toggles).
The group exposes `role="group"`, `aria-label` or `aria-labelledby`, `aria-describedby`, and `aria-invalid`.
Each option is a `<button type="button">` with `aria-pressed` reflecting selection, `aria-label` only applied when the option label is empty, and `data-test` from `testId` when provided.
In `single` mode, clicking the selected option clears the value to `null` unless `allowDeselect` is `false`, in which case the selection is retained; in `multiple` mode, selection toggles an array of values.
Option icons render inside the button with `aria-hidden="true"`.
Clicks are ignored when the option or group is disabled, or when `readonly` is set.
Focus and blur on option buttons emit `focused` and `blurred`; blur also marks the control touched.

## `ds-slider`

Single-value or range slider that implements `ControlValueAccessor`.
`DsSliderValue` is `number | readonly [number, number]`.

| Kind   | Name          | Type                                       | Notes                                                                                         |
| ------ | ------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Input  | `value`       | `DsSliderValue` (two-way)                  | Default `0`; supports `[(value)]` and Angular forms.                                          |
| Input  | `min`         | `number`                                   | Default `0`.                                                                                  |
| Input  | `max`         | `number`                                   | Default `100`.                                                                                |
| Input  | `step`        | `number`                                   | Default `1`.                                                                                  |
| Input  | `range`       | `boolean`                                  | Default `false`; renders two native range inputs for a tuple value.                           |
| Input  | `label`       | `string \| undefined`                      | Default `undefined`; visible label, with an asterisk when `required`.                         |
| Input  | `hint`        | `string \| undefined`                      | Default `undefined`; helper text linked with `aria-describedby` when no error is present.     |
| Input  | `error`       | `string \| undefined`                      | Default `undefined`; error text; sets invalid state and takes `aria-describedby` precedence.  |
| Input  | `ariaLabel`   | `string \| undefined`                      | Default `undefined`; fallback label on the single range input when no visible `label` exists. |
| Input  | `startLabel`  | `string`                                   | Default `Minimum`; accessible label for the lower range input.                                |
| Input  | `endLabel`    | `string`                                   | Default `Maximum`; accessible label for the upper range input.                                |
| Input  | `showValue`   | `boolean`                                  | Default `false`; shows formatted value text in the header.                                    |
| Input  | `formatValue` | `((value: number) => string) \| undefined` | Default `undefined`; formats displayed values, falling back to `String(value)`.               |
| Input  | `size`        | `DsSize \| undefined`                      | Default `undefined`; inherits surrounding density when omitted.                               |
| Input  | `disabled`    | `boolean`                                  | Default `false`; combined with the form disabled state.                                       |
| Input  | `readonly`    | `boolean`                                  | Default `false`; sets `aria-readonly` and reverts input changes.                              |
| Input  | `required`    | `boolean`                                  | Default `false`; shows a visual asterisk on the label.                                        |
| Input  | `invalid`     | `boolean`                                  | Default `false`; applies invalid state together with `error`.                                 |
| Output | `changed`     | `DsSliderValue`                            | Emitted when the user changes the single value or range tuple.                                |
| Output | `focused`     | `FocusEvent`                               | Emitted on focus of a range input.                                                            |
| Output | `blurred`     | `FocusEvent`                               | Emitted on blur of a range input.                                                             |

Projection: no content projection slots.

`writeValue` clamps finite numeric values and normalizes range arrays by clamping both bounds and ordering them from low to high.
`setDisabledState` merges the form disabled state with `disabled`.
Input values are clamped between `min` and `max`; range input changes prevent the lower handle from crossing the upper handle and vice versa.
In range mode, the computed range falls back to `[min, max]` when `value` is not an array.
Range inputs expose `startLabel` and `endLabel` as `aria-label` and use the combined `"start - end"` value text for `aria-valuetext`.
A single range input uses `label` via `aria-labelledby` and falls back to `ariaLabel` when no visible label exists.
`showValue` displays `valueText`, using `formatValue` when provided.
Changes are reverted when `disabled` or `readonly`.
