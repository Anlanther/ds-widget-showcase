# Design System Form Choice Controls

`@design-system/forms` radio group and button toggle group controls.
Input, toggle, checkbox, and slider controls live in [design-system-components-forms-controls.md](./design-system-components-forms-controls.md).
See [design-system-components-forms.md](./design-system-components-forms.md) for shared conventions, mobile and touch behavior, and public symbols.

## `ds-radio-group`

Radio group that implements `ControlValueAccessor` and renders a `<fieldset>` with `role="radiogroup"`.
Supporting types:

### When to use

- Use when users must choose exactly one option from a short, visible set of choices.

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

### When to use

- Use for a short, mutually exclusive local mode or presentation choice inside one widget or toolbar where the destination does not change and state is component-local, such as editable and server-paged grid modes; use `ds-select` for long local mode lists that would overflow.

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
Use `ds-button-toggle-group` for a short, mutually exclusive local mode or presentation choice inside one widget or toolbar where the destination does not change and the state is component-local, such as the Grid Demo editable and server-paged modes, and use `ds-select` for long local mode lists such as the Chart Demo chart type selector.
Do not use it for navigable page sections; use `ds-tabs` for peer destinations, `ds-button` for command actions, and filter controls for narrowing data; see [design-system.md](../../../../docs/design-system.md#choosing-tabs-buttons-and-toggles).
The group exposes `role="group"`, `aria-label` or `aria-labelledby`, `aria-describedby`, and `aria-invalid`.
Each option is a `<button type="button">` with `aria-pressed` reflecting selection, `aria-label` only applied when the option label is empty, and `data-test` from `testId` when provided.
In `single` mode, clicking the selected option clears the value to `null` unless `allowDeselect` is `false`, in which case the selection is retained; in `multiple` mode, selection toggles an array of values.
Option icons render inside the button with `aria-hidden="true"`.
Clicks are ignored when the option or group is disabled, or when `readonly` is set.
Focus and blur on option buttons emit `focused` and `blurred`; blur also marks the control touched.
