# Design System Tree Components

`@design-system/forms` checkbox tree and checkbox tree summary controls.
File upload and composer controls live in [design-system-components-forms-upload-composer.md](./design-system-components-forms-upload-composer.md).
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
