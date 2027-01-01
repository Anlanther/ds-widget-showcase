# Design System Autocomplete

`@design-system/forms` autocomplete control.
Chips and select components live in [design-system-components-forms-selection.md](./design-system-components-forms-selection.md).
See [design-system-components-forms.md](./design-system-components-forms.md) for shared conventions, mobile and touch behavior, and public symbols.

## `ds-autocomplete`

Text input with filtered suggestions that implements `ControlValueAccessor` and renders a portaled listbox panel.
Supporting types:

### When to use

- Use when users type to filter a potentially long list of suggestions and may enter or pick a value.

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
