# Design System Form Controls

`@design-system/forms` input, toggle, checkbox, and slider controls.
Radio group and button toggle group controls live in [design-system-components-forms-choices.md](./design-system-components-forms-choices.md).
See [design-system-components-forms.md](./design-system-components-forms.md) for shared conventions, mobile and touch behavior, and public symbols.

Every control on this page implements `ControlValueAccessor`, merges the form disabled state with its own `disabled` input in `setDisabledState`, and exposes no content projection slots.
`writeValue` normalization differs per control and is listed with each component.

## `ds-input`

Text and numeric input.
`DsInputType` is `"text" | "email" | "password" | "search" | "number" | "url" | "tel"`.

### When to use

- Use for single-line text, email, password, search, URL, telephone, and numeric entry fields.

### Inputs

| Name              | Type                            | Default     | Notes                                           |
| ----------------- | ------------------------------- | ----------- | ----------------------------------------------- |
| `label`           | `string \| undefined`           | `undefined` | Visible label; asterisk when `required`.        |
| `hint`            | `string \| undefined`           | `undefined` | Helper text; `aria-describedby` when no error.  |
| `error`           | `string \| undefined`           | `undefined` | Sets `aria-invalid`; wins `aria-describedby`.   |
| `placeholder`     | `string \| undefined`           | `undefined` | Native placeholder text.                        |
| `type`            | `DsInputType`                   | `text`      | Input type.                                     |
| `name`            | `string \| undefined`           | `undefined` | Native input name.                              |
| `id`              | `string \| undefined`           | `undefined` | Generated when omitted.                         |
| `autocomplete`    | `string \| undefined`           | `undefined` | Native autocomplete attribute.                  |
| `size`            | `DsSize \| undefined`           | `undefined` | Inherits surrounding density when omitted.      |
| `disabled`        | `boolean`                       | `false`     | Combined with the form disabled state.          |
| `readonly`        | `boolean`                       | `false`     | Native read-only state; blocks clearing.        |
| `required`        | `boolean`                       | `false`     | Native `required` and a visual asterisk.        |
| `clearable`       | `boolean`                       | `false`     | Clear button when non-empty, enabled, writable. |
| `prefixIcon`      | `string \| undefined`           | `undefined` | Icon name before the text.                      |
| `suffixIcon`      | `string \| undefined`           | `undefined` | Icon name after the text.                       |
| `ariaLabel`       | `string \| undefined`           | `undefined` | Fallback label when no visible `label`.         |
| `maxlength`       | `number \| undefined`           | `undefined` | Native max length.                              |
| `minlength`       | `number \| undefined`           | `undefined` | Native min length.                              |
| `min`             | `string \| number \| undefined` | `undefined` | Native min value.                               |
| `max`             | `string \| number \| undefined` | `undefined` | Native max value.                               |
| `step`            | `string \| number \| undefined` | `undefined` | Native step value.                              |
| `value` (two-way) | `string`                        | `""`        | Supports `[(value)]` and Angular forms.         |

### Outputs

| Name                 | Type         | Notes                                               |
| -------------------- | ------------ | --------------------------------------------------- |
| `cleared`            | `void`       | When the clear button is activated.                 |
| `submitted`          | `string`     | On Enter with the current value; default prevented. |
| `focused`, `blurred` | `FocusEvent` | On focus and blur.                                  |

`writeValue` normalizes `null` and `undefined` to `""`.
Input events update `value`, notify the form control, and emit `valueChange` through the model; blur marks the control touched and emits `blurred`.
The clear button is labelled `Clear input`, clears the value, notifies the form control and touched state, emits `cleared`, and focuses the input; it does nothing when `disabled` or `readonly`.
`prefixIcon` and `suffixIcon` render with `aria-hidden="true"`.
The error message sets `aria-invalid="true"`, and `aria-describedby` points to the error when one exists, otherwise to the hint when one exists.

## `ds-toggle`

Switch control that renders a `<button role="switch">` containing the shared `ds-switch-indicator` from `@design-system/ui`.

### When to use

- Use for binary settings that take effect immediately, such as enabling a preference or feature.

### Inputs

| Name                | Type                  | Default     | Notes                                           |
| ------------------- | --------------------- | ----------- | ----------------------------------------------- |
| `label`             | `string \| undefined` | `undefined` | Visible label and switch accessible name.       |
| `description`       | `string \| undefined` | `undefined` | Supporting text linked with `aria-describedby`. |
| `size`              | `DsSize \| undefined` | `undefined` | Inherits surrounding density when omitted.      |
| `disabled`          | `boolean`             | `false`     | Combined with the form disabled state.          |
| `name`              | `string \| undefined` | `undefined` | Defined as an input but not rendered.           |
| `id`                | `string \| undefined` | `undefined` | Switch id generated when omitted.               |
| `ariaLabel`         | `string \| undefined` | `undefined` | Fallback label when no visible `label`.         |
| `checked` (two-way) | `boolean`             | `false`     | Supports `[(checked)]` and Angular forms.       |

### Outputs

| Name                 | Type         | Notes                                       |
| -------------------- | ------------ | ------------------------------------------- |
| `changed`            | `boolean`    | With the next checked state on user toggle. |
| `focused`, `blurred` | `FocusEvent` | On focus and blur.                          |

`writeValue` coerces nullish values with `Boolean`.
The button exposes `aria-checked`, uses `aria-labelledby` when `label` is present, and otherwise falls back to `aria-label` with `ariaLabel`.
Clicking toggles the value, notifies the form control, marks the control touched, and emits `changed`; clicks are ignored while disabled.
Native button keyboard activation provides Enter and Space handling.

## `ds-checkbox`

Checkbox that supports checked and indeterminate states.

### When to use

- Use for binary or multi-select form choices, including parent controls that show an indeterminate state.

### Inputs

| Name                      | Type                  | Default     | Notes                                             |
| ------------------------- | --------------------- | ----------- | ------------------------------------------------- |
| `label`                   | `string \| undefined` | `undefined` | Visible label and accessible name source.         |
| `description`             | `string \| undefined` | `undefined` | Supporting text; `aria-describedby` fallback.     |
| `hint`                    | `string \| undefined` | `undefined` | Helper text; `aria-describedby` when no error.    |
| `error`                   | `string \| undefined` | `undefined` | Error text; invalidates; wins `aria-describedby`. |
| `size`                    | `DsSize \| undefined` | `undefined` | Inherits surrounding density when omitted.        |
| `disabled`                | `boolean`             | `false`     | Combined with the form disabled state.            |
| `readonly`                | `boolean`             | `false`     | Sets `aria-readonly` and blocks changes.          |
| `required`                | `boolean`             | `false`     | Native `required` and a visual asterisk.          |
| `invalid`                 | `boolean`             | `false`     | Invalid styling and `aria-invalid` with `error`.  |
| `name`                    | `string \| undefined` | `undefined` | Native checkbox name.                             |
| `id`                      | `string \| undefined` | `undefined` | Checkbox id generated when omitted.               |
| `ariaLabel`               | `string \| undefined` | `undefined` | Fallback label when no visible `label`.           |
| `checked` (two-way)       | `boolean`             | `false`     | Supports `[(checked)]` and Angular forms.         |
| `indeterminate` (two-way) | `boolean`             | `false`     | Supports `[(indeterminate)]`; native state.       |

### Outputs

| Name                 | Type         | Notes                                       |
| -------------------- | ------------ | ------------------------------------------- |
| `changed`            | `boolean`    | With the next checked state on user change. |
| `focused`, `blurred` | `FocusEvent` | On focus and blur.                          |

`writeValue` coerces the value with `Boolean`.
A change event updates `checked`, clears `indeterminate`, notifies the form control and touched state, and emits `changed`.
Changes are reverted when `disabled` or `readonly`.
`aria-describedby` prefers the error, then the hint, then the description.
The visual box renders a dash when indeterminate and a check icon when checked and not indeterminate.

## `ds-slider`

Single-value or range slider.
`DsSliderValue` is `number | readonly [number, number]`.

### When to use

- Use for selecting a numeric value or range from a bounded interval where approximate adjustment is acceptable.

### Inputs

| Name              | Type                                       | Default     | Notes                                             |
| ----------------- | ------------------------------------------ | ----------- | ------------------------------------------------- |
| `value` (two-way) | `DsSliderValue`                            | `0`         | Supports `[(value)]` and Angular forms.           |
| `min`             | `number`                                   | `0`         | Minimum value.                                    |
| `max`             | `number`                                   | `100`       | Maximum value.                                    |
| `step`            | `number`                                   | `1`         | Step increment.                                   |
| `range`           | `boolean`                                  | `false`     | Two native range inputs for a tuple value.        |
| `label`           | `string \| undefined`                      | `undefined` | Visible label; asterisk when `required`.          |
| `hint`            | `string \| undefined`                      | `undefined` | Helper text; `aria-describedby` when no error.    |
| `error`           | `string \| undefined`                      | `undefined` | Error text; invalidates; wins `aria-describedby`. |
| `ariaLabel`       | `string \| undefined`                      | `undefined` | Fallback label on the single range input.         |
| `startLabel`      | `string`                                   | `Minimum`   | Accessible label for the lower range input.       |
| `endLabel`        | `string`                                   | `Maximum`   | Accessible label for the upper range input.       |
| `showValue`       | `boolean`                                  | `false`     | Shows formatted value text in the header.         |
| `formatValue`     | `((value: number) => string) \| undefined` | `undefined` | Formats values; falls back to `String(value)`.    |
| `size`            | `DsSize \| undefined`                      | `undefined` | Inherits surrounding density when omitted.        |
| `disabled`        | `boolean`                                  | `false`     | Combined with the form disabled state.            |
| `readonly`        | `boolean`                                  | `false`     | Sets `aria-readonly` and reverts input changes.   |
| `required`        | `boolean`                                  | `false`     | Shows a visual asterisk on the label.             |
| `invalid`         | `boolean`                                  | `false`     | Invalid state together with `error`.              |

### Outputs

| Name                 | Type            | Notes                                       |
| -------------------- | --------------- | ------------------------------------------- |
| `changed`            | `DsSliderValue` | On user change of the value or range tuple. |
| `focused`, `blurred` | `FocusEvent`    | On focus and blur of a range input.         |

`writeValue` clamps finite numeric values and normalizes range arrays by clamping both bounds and ordering them from low to high.
Input values are clamped between `min` and `max`; range input changes prevent the lower handle from crossing the upper handle and vice versa.
In range mode, the computed range falls back to `[min, max]` when `value` is not an array.
Range inputs expose `startLabel` and `endLabel` as `aria-label` and use the combined `"start - end"` value text for `aria-valuetext`.
A single range input uses `label` via `aria-labelledby` and falls back to `ariaLabel` when no visible label exists.
`showValue` displays `valueText`, using `formatValue` when provided.
Changes are reverted when `disabled` or `readonly`.
