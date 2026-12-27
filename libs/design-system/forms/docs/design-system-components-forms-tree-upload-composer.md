# Design System Tree, Upload, and Composer Components

`@design-system/forms` checkbox tree, checkbox tree summary, file upload, and composer controls.
See [design-system-components-forms.md](./design-system-components-forms.md) for shared conventions, mobile and touch behavior, and public symbols.

## `ds-checkbox-tree`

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

The component also exposes a readonly `selection` computed signal containing the current grouped selection.
`writeValue` accepts string arrays and normalizes any other value to `[]`; `setDisabledState` merges the form disabled state with `disabled`.
Only enabled leaves are selectable; a disabled node excludes its whole subtree.
Selection is normalized to known enabled leaf ids in tree order, and unknown or duplicate ids are ignored.
Toggling a node checks all enabled leaves under it, or clears them when all are already selected; parent state is derived as checked, indeterminate (`aria-checked="mixed"`), or unchecked.
Selection counts reflect the full tree even when a search filters the visible nodes.
The search matches node names case-insensitively, keeps matching branches and full subtrees of matching nodes, temporarily expands matching branches while filtering, and restores the controlled `expandedIds` state when the query clears.
The generated selection payload contains each top-level root name and the selected leaves grouped by root id.
Saved views are app composition: apps can snapshot, persist, and restore `value` and `expandedIds`, and render their own dialogs or actions around the tree.
The tree renders a flat `role="tree"` with `aria-multiselectable="true"` and one `role="treeitem"` per visible node carrying `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded`, `aria-checked`, and `aria-disabled`.
Roving `tabindex` gives the tree one tab stop.
Keyboard handling: Arrow Down and Arrow Up move across visible nodes, Home and End jump to the first or last visible node, Arrow Right expands a collapsed node or moves to its first child, Arrow Left collapses an expanded node or moves to its parent, Space toggles the checkbox, Enter expands or collapses a parent and toggles a leaf, and printable characters perform a 500 ms typeahead search over visible node names.
Interaction is blocked when the control is disabled, selection is also blocked when `readonly`, and disabled nodes remain focusable and announced as disabled.

## `ds-checkbox-tree-summary`

Grouped summary of selected checkbox-tree leaves with per-root expand and collapse controls.
Supporting types:

- `DsCheckboxTreeSelection`: shared with `ds-checkbox-tree`.
- `DsCheckboxTreeSelectedItem`: shared with `ds-checkbox-tree`.
- `DsCheckboxTreeSummaryGroup`: exported grouping shape with `rootId`, `rootName`, and `items`.

| Kind  | Name        | Type                      | Notes                                                              |
| ----- | ----------- | ------------------------- | ------------------------------------------------------------------ |
| Input | `selection` | `DsCheckboxTreeSelection` | Default `{}`; grouped selected items keyed by root id.             |
| Input | `emptyText` | `string`                  | Default `No filters selected`; shown when no selected items exist. |
| Input | `viewLabel` | `string`                  | Default `View`; button label that expands a group.                 |
| Input | `hideLabel` | `string`                  | Default `Hide`; button label that collapses a group.               |
| Input | `size`      | `DsSize \| undefined`     | Default `undefined`; inherits surrounding density when omitted.    |

Projection: no content projection slots.

Entries with empty item arrays are skipped, groups render in selection order, expanded groups list their item names joined by `", "`, and each toggle is a `ds-button` with `aria-pressed` and an accessible label that includes the root name.

## `ds-file-upload`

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

## `ds-composer`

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

Projection: an `[dsComposerActions]` slot renders in the actions row between the attach button and the send/stop button.

The host exposes `data-streaming="true"` while streaming and `data-disabled="true"` while disabled.
`writeValue` normalizes nullish values to `""`, and `setDisabledState` merges the form disabled state with `disabled`.
Enter without Shift and without IME composition prevents the default action and submits unless `streaming` is true, where it preserves the draft.
Submit ignores disabled, read-only, empty drafts, and streaming; it emits `submitted` with the trimmed text, marks the control touched, and clears the value with `onChange("")` when `clearOnSubmit` is true.
Attach requests are ignored while disabled or read-only, and `stopped` is emitted while the stop button is shown during `streaming`.
