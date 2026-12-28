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
- Text-entry controls such as `ds-input`, `ds-autocomplete`, and `ds-composer`, plus the checkbox-tree filter input that uses `ds-input`, use `ds.form-text-size`, so they render at least `--ds-form-font-size-min` (`16px`) on coarse pointers and below `sm` to prevent mobile zoom.
- `ds-select` and `ds-autocomplete` panels cap their height to the viewport with a `dvh` fallback and scroll internally when options exceed the available space.
- Hover styling across controls is gated behind `hover: hover`, while selected, checked, and active states remain visible on touch.
- Checkbox tree rows and expand toggles, chips, radio options, sliders, and file upload actions expose touch-sized hit areas on coarse pointers.

## Public symbols

`src/index.ts` re-exports every symbol from these modules:

- `lib/input/input`: `DsInput`, `DsInputType`
- `lib/toggle/toggle`: `DsToggle`
- `lib/checkbox/checkbox`: `DsCheckbox`
- `lib/radio/radio`: `DsRadioGroup`, `DsRadioOption`, `DsRadioOrientation`
- `lib/button-toggle/button-toggle`: `DsButtonToggleGroup`, `DsButtonToggleOption`, `DsButtonToggleSelectionMode`, `DsButtonToggleValue`
- `lib/chips/chip`: `DsChip`, `DsChipVariant`
- `lib/chips/chip-list`: `DsChipList`, `DsChipOption`, `DsChipSelectionMode`, `DsChipListValue`
- `lib/slider/slider`: `DsSlider`, `DsSliderValue`
- `lib/select/select`: `DsSelect`, `DsSelectOption`, `DsSelectValue`
- `lib/autocomplete/autocomplete`: `DsAutocomplete`, `DsAutocompleteOption`
- `lib/checkbox-tree/checkbox-tree`: `DsCheckboxTree`
- `lib/checkbox-tree/component/checkbox-tree-summary/checkbox-tree-summary`: `DsCheckboxTreeSummary`
- `lib/checkbox-tree/checkbox-tree.types`: `DsTreeNode`, `DsCheckboxTreeSelectedItem`, `DsCheckboxTreeSelection`, `DsCheckboxTreeChange`, `DsCheckboxTreeSummaryGroup`
- `lib/file-upload/file-upload`: `DsFileUpload`, `DsFileUploadRejection`, `DsFileUploadRejectReason`
- `lib/composer/composer`: `DsComposer`

```ts
import { DsInput, DsToggle, DsSelect } from "@design-system/forms";
```

## Component documents

| Document                                                                                                 | Components                                           |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [design-system-components-forms-controls.md](./design-system-components-forms-controls.md)               | `ds-input`, `ds-toggle`, `ds-checkbox`, `ds-slider`. |
| [design-system-components-forms-choices.md](./design-system-components-forms-choices.md)                 | `ds-radio-group`, `ds-button-toggle-group`.          |
| [design-system-components-forms-selection.md](./design-system-components-forms-selection.md)             | `ds-chip`, `ds-chip-list`, `ds-select`.              |
| [design-system-components-forms-autocomplete.md](./design-system-components-forms-autocomplete.md)       | `ds-autocomplete`.                                   |
| [design-system-components-forms-tree.md](./design-system-components-forms-tree.md)                       | `ds-checkbox-tree`, `ds-checkbox-tree-summary`.      |
| [design-system-components-forms-upload-composer.md](./design-system-components-forms-upload-composer.md) | `ds-file-upload`, `ds-composer`.                     |
