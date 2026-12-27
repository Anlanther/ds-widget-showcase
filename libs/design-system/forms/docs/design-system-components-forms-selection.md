# Design System Form Selection Components

`@design-system/forms` chip, chip list, select, and autocomplete controls.
See [design-system-components-forms.md](./design-system-components-forms.md) for shared conventions, mobile and touch behavior, and public symbols.

## `ds-chip`

Standalone chip that supports selection, activation, removal, and optional default content projection.
`DsChipVariant` is `"default" | "primary"`.

| Kind   | Name          | Type                  | Notes                                                                                   |
| ------ | ------------- | --------------------- | --------------------------------------------------------------------------------------- |
| Input  | `label`       | `string \| undefined` | Default `undefined`; chip label; when empty, projected content renders instead.         |
| Input  | `icon`        | `string \| undefined` | Default `undefined`; icon name before the label.                                        |
| Input  | `selected`    | `boolean` (two-way)   | Default `false`; supports `[(selected)]` and toggles when `selectable` is true.         |
| Input  | `selectable`  | `boolean`             | Default `true`; controls whether activation toggles `selected` and sets `aria-pressed`. |
| Input  | `interactive` | `boolean`             | Default `true`; when true, the main area gets `role="button"` and `tabindex="0"` while enabled. |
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

## `ds-chip-list`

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

## `ds-select`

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

## `ds-autocomplete`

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
