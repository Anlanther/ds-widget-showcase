# Design System Form Components

These are the form components exported by `@design-system/forms`.
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

## Shared conventions

All components in this package are standalone, use the default `OnPush` change detection, and expose signal inputs and outputs.
Components that accept `size` use `DsSize = "sm" | "md" | "lg"` from `@design-system/tokens`.
An omitted `size` inherits the surrounding density; an explicit `size` sets `data-ds-density` on the host.
Each `(two-way)` row is an Angular `model()` input and also exposes a matching `<name>Change` output, so `[(name)]` works.
All inputs in this package are optional or have defaults, so no table row carries a `(required)` marker.
Components that implement `ControlValueAccessor` work with both two-way model bindings and Angular reactive or template-driven forms.

## Mobile and touch behavior

- Form controls apply coarse-pointer touch targets through `--ds-touch-target-min`, and buttons such as clear, remove, and add actions use touch-sized hit areas.
- Text-entry controls and the select and autocomplete search fields use `ds.form-text-size`, so they render at least `--ds-form-font-size-min` (`16px`) on coarse pointers and below `sm` to prevent mobile zoom.
- `ds-select` and `ds-autocomplete` panels cap their height to the viewport with a `dvh` fallback and scroll internally when options exceed the available space.
- Hover styling on chips, button toggles, checkbox trees, and file upload actions is gated behind `hover: hover`, while selected, checked, and active states remain visible on touch.
- Checkbox tree rows and expand toggles, chips, radio options, sliders, and file upload actions expose touch-sized hit areas on coarse pointers.

## Public symbols

`src/index.ts` re-exports every symbol from these modules:

- `input/input`: `DsInput`, `DsInputType`
- `toggle/toggle`: `DsToggle`
- `checkbox/checkbox`: `DsCheckbox`
- `radio/radio`: `DsRadioGroup`, `DsRadioOption`, `DsRadioOrientation`
- `button-toggle/button-toggle`: `DsButtonToggleGroup`, `DsButtonToggleOption`, `DsButtonToggleSelectionMode`, `DsButtonToggleValue`
- `chips/chip`: `DsChip`, `DsChipVariant`
- `chips/chip-list`: `DsChipList`, `DsChipOption`, `DsChipSelectionMode`, `DsChipListValue`
- `slider/slider`: `DsSlider`, `DsSliderValue`
- `select/select`: `DsSelect`, `DsSelectOption`, `DsSelectValue`
- `autocomplete/autocomplete`: `DsAutocomplete`, `DsAutocompleteOption`
- `checkbox-tree/checkbox-tree`: `DsCheckboxTree`
- `checkbox-tree/checkbox-tree-summary`: `DsCheckboxTreeSummary`
- `checkbox-tree/checkbox-tree.types`: `DsTreeNode`, `DsCheckboxTreeSelectedItem`, `DsCheckboxTreeSelection`, `DsCheckboxTreeChange`, `DsCheckboxTreeSummaryGroup`
- `file-upload/file-upload`: `DsFileUpload`, `DsFileUploadRejection`, `DsFileUploadRejectReason`
- `composer/composer`: `DsComposer`

```ts
import { DsInput, DsToggle, DsSelect } from "@design-system/forms";
```

## Components

### `ds-input`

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

### `ds-toggle`

Switch control that implements `ControlValueAccessor` and renders a `<button role="switch">`.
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

### `ds-checkbox`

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

### `ds-radio-group`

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

### `ds-button-toggle-group`

Group of selectable buttons that implements `ControlValueAccessor` in single or multiple selection mode.
Supporting types:

- `DsButtonToggleOption`: interface with `value: string`, `label: string`, optional `icon: string`, optional `disabled: boolean`, and optional `ariaLabel: string`.
- `DsButtonToggleSelectionMode`: `"single" | "multiple"`.
- `DsButtonToggleValue`: `string | readonly string[] | null`.

| Kind   | Name            | Type                              | Notes                                                                                        |
| ------ | --------------- | --------------------------------- | -------------------------------------------------------------------------------------------- |
| Input  | `options`       | `readonly DsButtonToggleOption[]` | Default `[]`.                                                                                |
| Input  | `value`         | `DsButtonToggleValue` (two-way)   | Default `null`; supports `[(value)]` and Angular forms.                                      |
| Input  | `selectionMode` | `DsButtonToggleSelectionMode`     | Default `single`.                                                                            |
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
The group exposes `role="group"`, `aria-label` or `aria-labelledby`, `aria-describedby`, and `aria-invalid`.
Each option is a `<button type="button">` with `aria-pressed` reflecting selection, and `aria-label` is only applied when the option label is empty.
In `single` mode, clicking the selected option clears the value to `null`; in `multiple` mode, selection toggles an array of values.
Option icons render inside the button with `aria-hidden="true"`.
Clicks are ignored when the option or group is disabled, or when `readonly` is set.
Focus and blur on option buttons emit `focused` and `blurred`; blur also marks the control touched.

### `ds-chip`

Standalone chip that supports selection, activation, removal, and optional default content projection.
`DsChipVariant` is `"default" | "primary"`.

| Kind   | Name          | Type                  | Notes                                                                                   |
| ------ | ------------- | --------------------- | --------------------------------------------------------------------------------------- |
| Input  | `label`       | `string \| undefined` | Default `undefined`; chip label; when empty, projected content renders instead.         |
| Input  | `icon`        | `string \| undefined` | Default `undefined`; icon name before the label.                                        |
| Input  | `selected`    | `boolean` (two-way)   | Default `false`; supports `[(selected)]` and toggles when `selectable` is true.         |
| Input  | `selectable`  | `boolean`             | Default `true`; controls whether activation toggles `selected` and sets `aria-pressed`. |
| Input  | `interactive` | `boolean`             | Default `true`; when true, the main area gets `role="button"` and `tabindex="0"`.       |
| Input  | `removable`   | `boolean`             | Default `false`; renders a remove button.                                               |
| Input  | `disabled`    | `boolean`             | Default `false`; sets `aria-disabled`, disables removal, and blocks activation.         |
| Input  | `variant`     | `DsChipVariant`       | Default `default`; exposed as `data-variant` on the host.                               |
| Input  | `size`        | `DsSize \| undefined` | Default `undefined`; inherits surrounding density when omitted.                         |
| Input  | `removeLabel` | `string`              | Default `Remove`; base label for the remove button.                                     |
| Input  | `ariaLabel`   | `string \| undefined` | Default `undefined`; fallback label when `label` is empty.                              |
| Output | `activated`   | `Event`               | Emitted on click or Enter/Space activation before any selection toggle.                 |
| Output | `removed`     | `MouseEvent`          | Emitted when the remove button is activated.                                            |

Projection: a default `<ng-content />` renders inside the chip main area when `label` is empty.

`DsChip` is not a `ControlValueAccessor`; use `selectedChange` or bindings through `DsChipList`.
The host exposes `data-selected` and `data-disabled` attributes in addition to `data-variant`.
Activation is ignored when `disabled` is true or `interactive` is false; activation emits `activated` and toggles `selected` only when `selectable` is true.
Enter and Space call `preventDefault()` and activate the chip.
The remove button stops click propagation, is disabled with the chip, and its accessible name is `"<removeLabel> <label>"` or `removeLabel` when no label exists; removal emits `removed` but does not change `selected`.
Icons render with `aria-hidden="true"`.

### `ds-chip-list`

Group of chips bound to a value with single or multiple selection, implementing `ControlValueAccessor`.
Supporting types:

- `DsChipOption`: interface with `value: string`, `label: string`, optional `icon: string`, and optional `disabled: boolean`.
- `DsChipSelectionMode`: `"single" | "multiple"`.
- `DsChipListValue`: `string | readonly string[] | null`.

| Kind   | Name            | Type                        | Notes                                                                                        |
| ------ | --------------- | --------------------------- | -------------------------------------------------------------------------------------------- |
| Input  | `options`       | `readonly DsChipOption[]`   | Default `[]`.                                                                                |
| Input  | `value`         | `DsChipListValue` (two-way) | Default `null`; supports `[(value)]` and Angular forms.                                      |
| Input  | `selectionMode` | `DsChipSelectionMode`       | Default `multiple`.                                                                          |
| Input  | `removable`     | `boolean`                   | Default `false`; forwarded to each chip to render remove buttons.                            |
| Input  | `removeLabel`   | `string`                    | Default `Remove`; forwarded to each chip.                                                    |
| Input  | `label`         | `string \| undefined`       | Default `undefined`; visible label and group label, with an asterisk when `required`.        |
| Input  | `hint`          | `string \| undefined`       | Default `undefined`; helper text linked with `aria-describedby` when no error is present.    |
| Input  | `error`         | `string \| undefined`       | Default `undefined`; error text; sets invalid state and takes `aria-describedby` precedence. |
| Input  | `ariaLabel`     | `string \| undefined`       | Default `undefined`; fallback label on the group when no visible `label` is provided.        |
| Input  | `size`          | `DsSize \| undefined`       | Default `undefined`; inherits surrounding density when omitted; forwarded to chips.          |
| Input  | `disabled`      | `boolean`                   | Default `false`; combined with the form disabled state and option-level `disabled`.          |
| Input  | `readonly`      | `boolean`                   | Default `false`; blocks selection changes and removal.                                       |
| Input  | `required`      | `boolean`                   | Default `false`; shows a visual asterisk on the label.                                       |
| Input  | `invalid`       | `boolean`                   | Default `false`; applies invalid state together with `error`.                                |
| Output | `changed`       | `DsChipListValue`           | Emitted when selection or removal updates the value.                                         |
| Output | `removed`       | `DsChipOption`              | Emitted when a chip remove button is activated.                                              |

Projection: no content projection slots.

`writeValue` copies array values, accepts string values, and normalizes any other value to `null`; `setDisabledState` merges the form disabled state with `disabled`.
Each option renders a `ds-chip` with `interactive` enabled, `selected` derived from the group value, and disabled combined from the group and option.
In `single` mode, selecting a chip sets its value and deselecting sets `null`; in `multiple` mode, selection adds or removes values from an array.
Chip removal emits `removed` with the option; if the option was selected, it is also removed from the value and the change is committed.
Selection changes, committed removals, and form updates call the change callback, mark the control touched, update `value`, and emit `changed`.
Selection and removal are ignored when disabled, read-only, or the option is disabled.
The group exposes `role="group"`, `aria-label` or `aria-labelledby`, `aria-describedby`, and `aria-invalid`.

### `ds-slider`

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

### `ds-select`

Select control that implements `ControlValueAccessor` and renders a combobox trigger with a portaled listbox panel.
Supporting types:

- `DsSelectOption`: interface with `value: string`, `label: string`, optional `description: string`, optional `icon: string`, and optional `disabled: boolean`.
- `DsSelectValue`: `string | readonly string[] | null`.
- `placement` uses `DsOverlayPlacement` from `@design-system/overlays`: `"top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "left-start" | "left-end" | "right" | "right-start" | "right-end"`.

| Kind   | Name            | Type                        | Notes                                                                                        |
| ------ | --------------- | --------------------------- | -------------------------------------------------------------------------------------------- |
| Input  | `options`       | `readonly DsSelectOption[]` | Default `[]`.                                                                                |
| Input  | `value`         | `DsSelectValue` (two-way)   | Default `null`; supports `[(value)]` and Angular forms.                                      |
| Input  | `open`          | `boolean` (two-way)         | Default `false`; supports `[(open)]` and controls the overlay panel.                         |
| Input  | `multiple`      | `boolean`                   | Default `false`; allows toggling multiple values in an array.                                |
| Input  | `closeOnSelect` | `boolean \| undefined`      | Default `undefined`; effective value is `closeOnSelect ?? !multiple`.                        |
| Input  | `placeholder`   | `string`                    | Default `Select an option`; shown when nothing is selected.                                  |
| Input  | `emptyText`     | `string`                    | Default `No options`; shown when `options` is empty.                                         |
| Input  | `label`         | `string \| undefined`       | Default `undefined`; visible label, with an asterisk when `required`.                        |
| Input  | `hint`          | `string \| undefined`       | Default `undefined`; helper text linked with `aria-describedby` when no error is present.    |
| Input  | `error`         | `string \| undefined`       | Default `undefined`; error text; sets invalid state and takes `aria-describedby` precedence. |
| Input  | `size`          | `DsSize \| undefined`       | Default `undefined`; inherits surrounding density when omitted and is passed to the overlay. |
| Input  | `disabled`      | `boolean`                   | Default `false`; combined with the form disabled state.                                      |
| Input  | `readonly`      | `boolean`                   | Default `false`; sets `aria-readonly` and blocks opening, selection, and clearing.           |
| Input  | `required`      | `boolean`                   | Default `false`; sets `aria-required` and shows a visual asterisk.                           |
| Input  | `invalid`       | `boolean`                   | Default `false`; applies invalid state together with `error`.                                |
| Input  | `clearable`     | `boolean`                   | Default `false`; shows a clear button when a value is selected, enabled, and not read-only.  |
| Input  | `name`          | `string \| undefined`       | Default `undefined`; bound as the `name` attribute on the trigger button.                    |
| Input  | `id`            | `string \| undefined`       | Default `undefined`; trigger id generated when omitted.                                      |
| Input  | `ariaLabel`     | `string \| undefined`       | Default `undefined`; fallback label on the trigger and panel when no visible `label` exists. |
| Input  | `placement`     | `DsOverlayPlacement`        | Default `bottom-start`; preferred panel placement.                                           |
| Input  | `clearLabel`    | `string`                    | Default `Clear selection`; accessible label for the clear button.                            |
| Output | `changed`       | `DsSelectValue`             | Emitted on option selection and clearing.                                                    |
| Output | `opened`        | `void`                      | Emitted when the overlay panel opens.                                                        |
| Output | `closed`        | `void`                      | Emitted when the overlay panel closes.                                                       |
| Output | `cleared`       | `void`                      | Emitted when the clear button is activated.                                                  |
| Output | `focused`       | `FocusEvent`                | Emitted when the trigger receives focus.                                                     |
| Output | `blurred`       | `FocusEvent`                | Emitted when the trigger loses focus.                                                        |

Projection: no content projection slots.

`writeValue` copies array values, accepts string values, and normalizes any other value to `null`; `setDisabledState` merges the form disabled state with `disabled`.
The trigger is a `<button role="combobox">` with `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-required`, `aria-readonly`, `aria-invalid`, and `aria-describedby`.
The panel is opened through `DsOverlayService.openTemplate`, anchored to the control, width-matched, and configured to close on Escape and outside pointer; it does not trap focus or restore focus.
The panel uses `role="listbox"` with `aria-multiselectable="true"` when `multiple` is set, and its fallback accessible name is `ariaLabel` or `Options`.
The trigger displays the selected labels joined by `", "`, or the placeholder when nothing is selected; an icon appears on the trigger only when exactly one option is selected.
Clicking an option toggles it in multiple mode and sets it in single mode, then emits `changed`; the panel closes according to `closeOnSelect ?? !multiple` and refocuses the trigger when it closes.
The clear button stops propagation, sets the value to `[]` in multiple mode or `null` otherwise, notifies the form control, emits `changed` and `cleared`, and refocuses the trigger.
Keyboard handling on the trigger: Arrow Down and Arrow Up open the panel or move the active enabled option with wrapping, Home and End focus the first or last enabled option while open, Enter and Space open the panel or select the active option, Tab closes an open panel, and printable single characters start a 500 ms typeahead search over option labels.
`opened` is emitted when the overlay ref is created; `closed` is emitted from the overlay close callback after setting `open` to `false`.
Trigger click and open operations are ignored when disabled or read-only; option selection also ignores disabled options.

### `ds-autocomplete`

Text input with filtered suggestions that implements `ControlValueAccessor` and renders a portaled listbox panel.
Supporting types:

- `DsAutocompleteOption`: interface with `value: string`, `label: string`, optional `description: string`, optional `icon: string`, and optional `disabled: boolean`.
- `placement` uses `DsOverlayPlacement` from `@design-system/overlays`: `"top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "left-start" | "left-end" | "right" | "right-start" | "right-end"`.

| Kind   | Name                    | Type                              | Notes                                                                                          |
| ------ | ----------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| Input  | `options`               | `readonly DsAutocompleteOption[]` | Default `[]`.                                                                                  |
| Input  | `value`                 | `string` (two-way)                | Default `""`; supports `[(value)]` and Angular forms.                                          |
| Input  | `open`                  | `boolean` (two-way)               | Default `false`; supports `[(open)]` and controls the overlay panel.                           |
| Input  | `label`                 | `string \| undefined`             | Default `undefined`; visible label, with an asterisk when `required`.                          |
| Input  | `hint`                  | `string \| undefined`             | Default `undefined`; helper text linked with `aria-describedby` when no error is present.      |
| Input  | `error`                 | `string \| undefined`             | Default `undefined`; error text; sets invalid state and takes `aria-describedby` precedence.   |
| Input  | `placeholder`           | `string \| undefined`             | Default `undefined`; native placeholder text.                                                  |
| Input  | `size`                  | `DsSize \| undefined`             | Default `undefined`; inherits surrounding density when omitted and is passed to the overlay.   |
| Input  | `disabled`              | `boolean`                         | Default `false`; combined with the form disabled state.                                        |
| Input  | `readonly`              | `boolean`                         | Default `false`; sets native read-only and `aria-readonly`, and blocks edits and opening.      |
| Input  | `required`              | `boolean`                         | Default `false`; sets native `required`, `aria-required`, and a visual asterisk.               |
| Input  | `invalid`               | `boolean`                         | Default `false`; applies invalid state together with `error`.                                  |
| Input  | `clearable`             | `boolean`                         | Default `false`; shows a clear button when the value is non-empty, enabled, and not read-only. |
| Input  | `loading`               | `boolean`                         | Default `false`; shows a loading status with `DsSpinner` in the panel instead of options.      |
| Input  | `loadingLabel`          | `string`                          | Default `Loading suggestions`; status text and spinner label while loading.                    |
| Input  | `minLength`             | `number`                          | Default `0`; minimum filter term length required before opening.                               |
| Input  | `noResultsText`         | `string`                          | Default `No matches`; shown when filtered options are empty and not loading.                   |
| Input  | `autoActiveFirstOption` | `boolean`                         | Default `true`; activates the first enabled filtered option after input or opening.            |
| Input  | `prefixIcon`            | `string \| undefined`             | Default `undefined`; icon name before the input.                                               |
| Input  | `name`                  | `string \| undefined`             | Default `undefined`; native input name.                                                        |
| Input  | `id`                    | `string \| undefined`             | Default `undefined`; input id generated when omitted.                                          |
| Input  | `ariaLabel`             | `string \| undefined`             | Default `undefined`; fallback label on the input and panel when no visible `label` exists.     |
| Input  | `placement`             | `DsOverlayPlacement`              | Default `bottom-start`; preferred panel placement.                                             |
| Input  | `clearLabel`            | `string`                          | Default `Clear input`; accessible label for the clear button.                                  |
| Output | `changed`               | `string`                          | Emitted on input, option selection, and clearing with the current value.                       |
| Output | `search`                | `string`                          | Emitted on each input event with the typed value.                                              |
| Output | `optionSelected`        | `DsAutocompleteOption`            | Emitted when an option is selected from the list.                                              |
| Output | `cleared`               | `void`                            | Emitted when the clear button is activated.                                                    |
| Output | `opened`                | `void`                            | Emitted when the overlay panel opens.                                                          |
| Output | `closed`                | `void`                            | Emitted when the overlay panel closes.                                                         |
| Output | `focused`               | `FocusEvent`                      | Emitted when the input receives focus.                                                         |
| Output | `blurred`               | `FocusEvent`                      | Emitted when the input loses focus.                                                            |

Projection: no content projection slots.

`writeValue` normalizes nullish values to `""`, sets `value`, and resolves `selectedOption` from the current `options` by matching value; `setDisabledState` merges the form disabled state with `disabled`.
The input is `<input type="text" role="combobox" aria-autocomplete="list" autocomplete="off">` with `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-labelledby`, `aria-label`, `aria-invalid`, `aria-required`, `aria-readonly`, and `aria-describedby`.
The panel is opened through `DsOverlayService.openTemplate`, anchored to the control, width-matched, and configured to close on Escape and outside pointer; it does not trap focus or restore focus.
The panel uses `role="listbox"` with a fallback accessible name of `ariaLabel` or `Suggestions`.
Filtering uses the trimmed lowercase `value` and matches options whose `label` or `value` contains the term case-insensitively; when a selected option matches the current value, the filter term is empty and all options are shown.
Input changes clear the selected option, update `value`, notify the form control, emit `changed` and `search`, reset the active option according to `autoActiveFirstOption`, and open or close the panel based on `minLength`, availability, and loading state.
The panel opens on focus or input click only when enabled, not read-only, and the filter term meets `minLength`.
It opens when `loading` is true, filtered options exist, or `options` is non-empty.
The panel shows the loading status while `loading` is true, otherwise `noResultsText` when filtered options are empty, otherwise the filtered options with icons, descriptions, and a check icon on the selected value.
Selecting an option sets `selectedOption`, sets `value` to the option value, notifies the form control, emits `changed` and `optionSelected`, closes the panel, and refocuses the input.
The clear button stops propagation, clears `selectedOption` and `value`, notifies the form control, emits `changed` with `""` and `cleared`, closes the panel, resets the active option, and refocuses the input.
Keyboard handling: Arrow Down and Arrow Up open the panel or move the active enabled option with wrapping, Home and End focus the first or last enabled option while open, Enter selects the active filtered option while open, Tab closes an open panel, and Escape closes through the overlay.
Pointer moves over enabled options set the active index.
Opening, input edits, and clearing are blocked when `disabled` or `readonly`.

### `ds-checkbox-tree`

Hierarchical checkbox tree that implements `ControlValueAccessor` with cascading leaf selection, indeterminate parent states, search, expansion, selection counts, and an optional selection summary.
Supporting types:

- `DsTreeNode`: readonly interface with `id: string`, `name: string`, optional `children: readonly DsTreeNode[]`, and optional `disabled: boolean`. Node ids must be unique within a tree.
- `DsCheckboxTreeSelectedItem`: interface with `id: string`, `name: string`, `rootId: string`, and `rootName: string`.
- `DsCheckboxTreeSelection`: `Readonly<Record<string, readonly DsCheckboxTreeSelectedItem[]>>` grouped by top-level root id.
- `DsCheckboxTreeChange`: interface with `selectedIds`, `selectedItems`, and `selection`.
- `DsCheckboxTreeSummaryGroup`: interface with `rootId`, `rootName`, and `items` used by `ds-checkbox-tree-summary`.

| Kind   | Name                | Type                          | Notes                                                                                               |
| ------ | ------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| Input  | `nodes`             | `readonly DsTreeNode[]`       | Default `[]`; hierarchical data source.                                                             |
| Input  | `value`             | `readonly string[]` (two-way) | Default `[]`; selected enabled leaf ids; supports `[(value)]` and Angular forms.                    |
| Input  | `expandedIds`       | `readonly string[]` (two-way) | Default `[]`; expanded parent ids; supports `[(expandedIds)]`.                                      |
| Input  | `query`             | `string` (two-way)            | Default `""`; search text bound to the built-in filter input.                                       |
| Input  | `showFilter`        | `boolean`                     | Default `true`; renders the filter input.                                                           |
| Input  | `showSummary`       | `boolean`                     | Default `true`; renders `ds-checkbox-tree-summary` below the tree.                                  |
| Input  | `showCounts`        | `boolean`                     | Default `true`; shows selected and total enabled leaf counts on non-leaf nodes.                     |
| Input  | `label`             | `string \| undefined`         | Default `undefined`; visible label and accessible name source.                                      |
| Input  | `hint`              | `string \| undefined`         | Default `undefined`; helper text linked with `aria-describedby` when no error is present.           |
| Input  | `error`             | `string \| undefined`         | Default `undefined`; error text; makes the control invalid and takes `aria-describedby` precedence. |
| Input  | `filterLabel`       | `string`                      | Default `Filter`; label for the built-in filter input.                                              |
| Input  | `filterPlaceholder` | `string`                      | Default `Search nodes`; placeholder for the built-in filter input.                                  |
| Input  | `emptyText`         | `string`                      | Default `No options`; shown when `nodes` is empty or the tree has no nodes.                         |
| Input  | `noResultsText`     | `string`                      | Default `No matches`; shown when a search returns no matches.                                       |
| Input  | `maxHeight`         | `string \| undefined`         | Default `30vh`; maximum height of the scrollable tree panel.                                        |
| Input  | `size`              | `DsSize \| undefined`         | Default `undefined`; inherits surrounding density when omitted.                                     |
| Input  | `disabled`          | `boolean`                     | Default `false`; combined with the form disabled state and blocks all interaction.                  |
| Input  | `readonly`          | `boolean`                     | Default `false`; blocks selection changes while allowing expansion and filtering.                   |
| Input  | `required`          | `boolean`                     | Default `false`; shows a visual asterisk.                                                           |
| Input  | `invalid`           | `boolean`                     | Default `false`; applies invalid styling and `aria-invalid` together with `error`.                  |
| Input  | `id`                | `string \| undefined`         | Default `undefined`; base id generated when omitted.                                                |
| Input  | `ariaLabel`         | `string \| undefined`         | Default `undefined`; fallback accessible name when no visible `label` is provided.                  |
| Output | `changed`           | `DsCheckboxTreeChange`        | Emitted after a user selection change with normalized ids, selected items, and grouped selection.   |
| Output | `focused`           | `FocusEvent`                  | Emitted when a tree item receives focus.                                                            |
| Output | `blurred`           | `FocusEvent`                  | Emitted when focus leaves the tree control.                                                         |

Projection: no content projection slots.

`writeValue` accepts string arrays and normalizes any other value to `[]`; `setDisabledState` merges the form disabled state with `disabled`.
Only enabled leaves are selectable; a disabled node excludes its whole subtree.
`value` is normalized to known enabled leaf ids in tree order, and unknown or duplicate ids are ignored.
Toggling a node checks all enabled leaves under it, or clears them when all are already selected; parent state is derived as checked, indeterminate (`aria-checked="mixed"`), or unchecked.
Selection counts reflect the full tree even when a search filters the visible nodes.
The search matches node names case-insensitively, keeps matching branches and full subtrees of matching nodes, temporarily expands matching branches while filtering, and restores the controlled `expandedIds` state when the query clears.
The generated selection payload contains each top-level root name and the selected leaves grouped by root id.
Saved views are app composition: apps can snapshot, persist, and restore `value` and `expandedIds`, and render their own dialogs or actions around the tree.
The tree renders a flat `role="tree"` with `aria-multiselectable="true"` and one `role="treeitem"` per visible node carrying `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded`, `aria-checked`, and `aria-disabled`.
Roving `tabindex` gives the tree one tab stop.
Keyboard handling: Arrow Down and Arrow Up move across visible nodes, Home and End jump to the first or last visible node, Arrow Right expands a collapsed node or moves to its first child, Arrow Left collapses an expanded node or moves to its parent, Space toggles the checkbox, Enter expands or collapses a parent and toggles a leaf, and printable characters perform a 500 ms typeahead search over visible node names.
Interaction is blocked when the control is disabled, selection is also blocked when `readonly`, and disabled nodes remain focusable and announced as disabled.

### `ds-checkbox-tree-summary`

Grouped summary of selected checkbox-tree leaves with per-root expand and collapse controls.
Supporting types:

- `DsCheckboxTreeSelection`: shared with `ds-checkbox-tree`.
- `DsCheckboxTreeSelectedItem`: shared with `ds-checkbox-tree`.
- `DsCheckboxTreeSummaryGroup`: internal grouping shape with `rootId`, `rootName`, and `items`.

| Kind  | Name        | Type                      | Notes                                                              |
| ----- | ----------- | ------------------------- | ------------------------------------------------------------------ |
| Input | `selection` | `DsCheckboxTreeSelection` | Default `{}`; grouped selected items keyed by root id.             |
| Input | `emptyText` | `string`                  | Default `No filters selected`; shown when no selected items exist. |
| Input | `viewLabel` | `string`                  | Default `View`; button label that expands a group.                 |
| Input | `hideLabel` | `string`                  | Default `Hide`; button label that collapses a group.               |
| Input | `size`      | `DsSize \| undefined`     | Default `undefined`; inherits surrounding density when omitted.    |

Projection: no content projection slots.

Entries with empty item arrays are skipped, groups render in selection order, expanded groups list their item names joined by `", "`, and each toggle is a `ds-button` with `aria-pressed` and an accessible label that includes the root name.

### `ds-file-upload`

Drag-and-drop file upload control that implements `ControlValueAccessor` for Angular forms.
`DsFileUploadRejectReason` is `"accept" | "maxSize" | "maxFiles"`, and `DsFileUploadRejection` is `{ file: File; reason: DsFileUploadRejectReason }`.

| Kind   | Name            | Type                               | Notes                                                                                                       |
| ------ | --------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Input  | `label`         | `string \| undefined`              | Default `undefined`; visible label linked to the file input and shows an asterisk when `required`.          |
| Input  | `hint`          | `string \| undefined`              | Default `undefined`; helper text linked with `aria-describedby` when no error is present.                   |
| Input  | `error`         | `string \| undefined`              | Default `undefined`; sets `aria-invalid` and takes `aria-describedby` precedence.                           |
| Input  | `ariaLabel`     | `string \| undefined`              | Default `undefined`; accessible name fallback when no visible `label` exists; falls back to `dropLabel`.    |
| Input  | `name`          | `string \| undefined`              | Default `undefined`; native input name.                                                                     |
| Input  | `id`            | `string \| undefined`              | Default `undefined`; generated when omitted.                                                                |
| Input  | `accept`        | `string \| undefined`              | Default `undefined`; comma-separated extensions, MIME types, or wildcard types enforced on select and drop. |
| Input  | `multiple`      | `boolean`                          | Default `false`; allows selecting or dropping more than one file.                                           |
| Input  | `maxSize`       | `number \| undefined`              | Default `undefined`; maximum size per file in bytes.                                                        |
| Input  | `maxFiles`      | `number \| undefined`              | Default `undefined`; maximum number of files; single mode always allows one file.                           |
| Input  | `size`          | `DsSize \| undefined`              | Default `undefined`; inherits surrounding density when omitted.                                             |
| Input  | `disabled`      | `boolean`                          | Default `false`; combined with the form disabled state.                                                     |
| Input  | `readonly`      | `boolean`                          | Default `false`; blocks selection, drop, and removal while still displaying existing files.                 |
| Input  | `required`      | `boolean`                          | Default `false`; sets native `required` and shows a visual asterisk.                                        |
| Input  | `invalid`       | `boolean`                          | Default `false`; marks the control invalid without a message.                                               |
| Input  | `loading`       | `boolean`                          | Default `false`; shows a spinner, disables interaction, and hides removal controls.                         |
| Input  | `dropLabel`     | `string`                           | Default `Drag and drop files here`; dropzone title and accessible name fallback.                            |
| Input  | `browseLabel`   | `string`                           | Default `Browse files`; browse call to action inside the dropzone.                                          |
| Input  | `dropHint`      | `string \| undefined`              | Default `undefined`; supporting line inside the dropzone.                                                   |
| Input  | `loadingLabel`  | `string`                           | Default `Uploading`; spinner label and dropzone title while loading.                                        |
| Input  | `fileListLabel` | `string`                           | Default `Selected files`; accessible name for the selected file list.                                       |
| Input  | `removeLabel`   | `string`                           | Default `Remove`; prefix for each remove button's accessible label combined with the file name.             |
| Input  | `value`         | `readonly File[]` (two-way)        | Default `[]`; supports `[(value)]` and Angular forms.                                                       |
| Output | `changed`       | `readonly File[]`                  | Emitted with the next file list whenever files are added or removed.                                        |
| Output | `added`         | `readonly File[]`                  | Emitted with the newly accepted files.                                                                      |
| Output | `removed`       | `File`                             | Emitted when a file is removed with its remove button.                                                      |
| Output | `rejected`      | `readonly DsFileUploadRejection[]` | Emitted when files fail `accept`, `maxSize`, or `maxFiles` checks.                                          |
| Output | `focused`       | `FocusEvent`                       | Emitted on focus.                                                                                           |
| Output | `blurred`       | `FocusEvent`                       | Emitted on blur.                                                                                            |

Projection: no content projection slots.

`writeValue` normalizes `File[]`, `FileList`, `null`, and `undefined` to `readonly File[]`, and `setDisabledState` merges the form disabled state with `disabled`.
The file input overlays the dropzone, provides native click, Enter, and Space activation, and is disabled whenever the control is disabled, readonly, or loading.
Dropping files appends to the existing list when `multiple` is true and replaces the existing file otherwise.
Files are checked in order for `accept` match, `maxSize`, and remaining `maxFiles` capacity, and rejected files are reported through `rejected` and an accessible error message under the control.
An `error` input takes precedence over the generated rejection message.
Removing a file notifies the form control, emits `removed` and `changed`, clears any generated rejection message, and returns focus to the file input.
The selected file list shows each name and formatted size, truncates long names, and renders remove buttons only while the control is interactive.

### `ds-composer`

Chat and comment composer that implements `ControlValueAccessor` for the draft text and owns the send/stop and attach controls.
The textarea auto-grows up to `40dvh` and applies `ds.form-text-size` for mobile text entry.

| Kind   | Name              | Type                  | Notes                                                                                      |
| ------ | ----------------- | --------------------- | ------------------------------------------------------------------------------------------ |
| Input  | `value`           | `string` (two-way)    | Default `""`; draft text and forms value.                                                  |
| Input  | `placeholder`     | `string`              | Default `Write a message`.                                                                 |
| Input  | `ariaLabel`       | `string`              | Default `Message`; accessible label for the textarea.                                      |
| Input  | `attachLabel`     | `string`              | Default `Attach files`; accessible label for the attach button.                            |
| Input  | `sendLabel`       | `string`              | Default `Send`.                                                                            |
| Input  | `stopLabel`       | `string`              | Default `Stop generating`.                                                                 |
| Input  | `streaming`       | `boolean`             | Default `false`; replaces send with stop and makes Enter a no-op that preserves the draft. |
| Input  | `disabled`        | `boolean`             | Default `false`; combined with the form disabled state.                                    |
| Input  | `readonly`        | `boolean`             | Default `false`; disables submit, attach, and editing.                                     |
| Input  | `showAttach`      | `boolean`             | Default `true`; shows the attach button.                                                   |
| Input  | `clearOnSubmit`   | `boolean`             | Default `true`; clears and calls `onChange("")` after submit.                              |
| Input  | `maxlength`       | `number \| undefined` | Default `undefined`; native max length.                                                    |
| Input  | `rows`            | `number`              | Default `1`; initial textarea rows.                                                        |
| Input  | `size`            | `DsSize \| undefined` | Default `undefined`; inherits surrounding density when omitted.                            |
| Output | `submitted`       | `string`              | Emitted with trimmed text on send click or Enter without Shift.                            |
| Output | `stopped`         | `void`                | Emitted when the stop button is activated.                                                 |
| Output | `attachRequested` | `void`                | Emitted when the attach button is activated.                                               |
| Output | `focused`         | `FocusEvent`          | Emitted on focus.                                                                          |
| Output | `blurred`         | `FocusEvent`          | Emitted on blur.                                                                           |
