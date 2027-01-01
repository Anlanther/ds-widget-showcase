# Design System Tree Selection Components

`@design-system/tree` checkbox tree, checkbox tree summary, and tree select controls.
See [design-system-components-tree.md](./design-system-components-tree.md) for `ds-tree`, the shared hierarchy core, and package conventions.

## Exported symbols

`src/index.ts` re-exports the checkbox tree and tree select families from `lib/checkbox-tree` and `lib/tree-select`:

- Components: `DsCheckboxTree`, `DsCheckboxTreeSummary`, `DsTreeSelect`
- Types: `DsTreeNode`, `DsCheckboxTreeSelectedItem`, `DsCheckboxTreeSelection`, `DsCheckboxTreeChange`, `DsCheckboxTreeSummaryGroup`, `DsTreeSelectValue`, `DsTreeSelectChange`

```ts
import { DsCheckboxTree, DsCheckboxTreeSummary, DsTreeSelect } from "@design-system/tree";
import type { DsTreeNode, DsCheckboxTreeChange } from "@design-system/tree";
```

`DsTreeNode` is the shared hierarchy input shape: `{ id: string, name: string, children?: readonly DsTreeNode[], disabled?: boolean }`.
Node ids must be unique within a tree, and a disabled node excludes its whole subtree from selection.

## `ds-checkbox-tree`

Hierarchical checkbox tree that implements `ControlValueAccessor` with cascading leaf selection, indeterminate parent states, search, expansion, selection counts, and an optional selection summary.

### When to use

- Use for selecting multiple leaves from a hierarchy, such as permissions, categories, or filters, with parent and indeterminate state.

Supporting types:

- `DsCheckboxTreeSelectedItem`: `{ id, name, rootId, rootName }` for one selected leaf.
- `DsCheckboxTreeSelection`: `Readonly<Record<string, readonly DsCheckboxTreeSelectedItem[]>>` grouped by top-level root id.
- `DsCheckboxTreeChange`: `{ selectedIds, selectedItems, selection }`.
- `DsCheckboxTreeSummaryGroup`: `{ rootId, rootName, items }` consumed by `ds-checkbox-tree-summary`.

### Inputs

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `nodes` | `readonly DsTreeNode[]` | `[]` | Hierarchical data source. |
| `value` (two-way) | `readonly string[]` | `[]` | Selected enabled leaf ids; supports `[(value)]` and Angular forms. |
| `expandedIds` (two-way) | `readonly string[]` | `[]` | Expanded parent ids; supports `[(expandedIds)]`. |
| `query` (two-way) | `string` | `""` | Search text bound to the built-in filter input. |
| `showFilter` | `boolean` | `true` | Renders the filter input. |
| `showSummary` | `boolean` | `true` | Renders `ds-checkbox-tree-summary` below the tree. |
| `showCounts` | `boolean` | `true` | Shows selected and total enabled leaf counts on non-leaf nodes. |
| `label` | `string \| undefined` | `undefined` | Visible label and accessible name source. |
| `hint` | `string \| undefined` | `undefined` | Helper text linked with `aria-describedby` when no error exists. |
| `error` | `string \| undefined` | `undefined` | Error text; invalidates the control and wins `aria-describedby`. |
| `filterLabel` | `string` | `Filter` | Label for the built-in filter input. |
| `filterPlaceholder` | `string` | `Search nodes` | Placeholder for the built-in filter input. |
| `emptyText` | `string` | `No options` | Shown when there are no nodes or no active filter. |
| `noResultsText` | `string` | `No matches` | Shown when an active filter matches nothing. |
| `maxHeight` | `string \| undefined` | `30vh` | Maximum height of the scrollable tree panel. |
| `size` | `DsSize \| undefined` | `undefined` | Inherits surrounding density when omitted. |
| `disabled` | `boolean` | `false` | Combined with the form disabled state; blocks all interaction. |
| `readonly` | `boolean` | `false` | Blocks selection changes while allowing expansion and filtering. |
| `required` | `boolean` | `false` | Shows a visual asterisk. |
| `invalid` | `boolean` | `false` | Applies invalid styling and `aria-invalid` together with `error`. |
| `id` | `string \| undefined` | `undefined` | Base id generated when omitted. |
| `ariaLabel` | `string \| undefined` | `undefined` | Fallback accessible name when no visible `label` is provided. |

### Outputs

| Name | Type | Notes |
| --- | --- | --- |
| `changed` | `DsCheckboxTreeChange` | After a user selection change; normalized ids, selected items, grouped selection. |
| `focused` | `FocusEvent` | When a tree item receives focus. |
| `blurred` | `FocusEvent` | When focus leaves the tree control. |

### Behavior

The component exposes a readonly `selection` computed signal with the current grouped selection.
`writeValue` keeps string array members and normalizes any other value to `[]`; `setDisabledState` merges the form disabled state with `disabled`.
Only enabled leaves are selectable; selection is normalized to known enabled leaf ids in tree order, and unknown or duplicate ids are ignored.
Toggling a node checks all enabled leaves under it, or clears them when all are already selected; parent state derives as checked, indeterminate (`aria-checked="mixed"`), or unchecked.
Selection counts reflect the full tree even while a search filters visible nodes.
The search matches node names case-insensitively, keeps matching branches and full subtrees of matching nodes, and renders matching branches expanded; while filtering, expand and collapse toggles only change a temporary filter-local set, so `expandedIds` stays untouched and the filter-local state resets when `query` changes.
The change payload carries each selected leaf's `rootId` and `rootName`, grouped by top-level root.
Saved views are app composition: apps snapshot, persist, and restore `value` and `expandedIds` and render their own dialogs or actions around the tree.

### Keyboard and accessibility

The tree renders a flat `role="tree"` with `aria-multiselectable="true"` and one `role="treeitem"` per visible node carrying `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded`, `aria-checked`, and `aria-disabled`.
Roving `tabindex` gives the tree one tab stop.
Arrow Down and Arrow Up move across visible nodes, Home and End jump to the first or last visible node, Arrow Right expands a collapsed node and focuses its first child or moves to the first child of an expanded node, Arrow Left collapses an expanded node or moves to its parent, Space toggles the checkbox, Enter expands or collapses a parent and toggles a leaf, and printable characters run a 500 ms typeahead search over visible node names.
Interaction is blocked when disabled; selection is also blocked when `readonly`, while disabled nodes stay focusable and are announced as disabled.

## `ds-checkbox-tree-summary`

Grouped summary of selected checkbox tree leaves with per-root expand and collapse controls.
Inputs:

### When to use

- Use to review and expand selected items grouped by root, including standalone summaries or `showSummary` inside `ds-checkbox-tree` and `ds-tree-select`.

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `selection` | `DsCheckboxTreeSelection` | `{}` | Grouped selected items keyed by root id. |
| `emptyText` | `string` | `No filters selected` | Shown when no selected items exist. |
| `viewLabel` | `string` | `View` | Button label that expands a group. |
| `hideLabel` | `string` | `Hide` | Button label that collapses a group. |
| `size` | `DsSize \| undefined` | `undefined` | Inherits surrounding density when omitted. |

Groups with empty item arrays are skipped and the rest render in selection order.
Expanded groups list their item names joined by `", "`.
Each toggle is a `ds-button` with `aria-pressed` and an accessible label combining the action label with the root name.

## `ds-tree-select`

Dropdown tree selector that implements `ControlValueAccessor` and supports single or multiple selection in a portaled panel.
`DsTreeSelectValue` is `string | readonly string[] | null`; `DsTreeSelectChange` is `{ value, selectedIds }`.

### When to use

- Use for selecting one node or multiple leaves from a hierarchy inside a compact form field.

### Inputs

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `nodes` | `readonly DsTreeNode[]` | `[]` | Hierarchical data source. |
| `value` (two-way) | `DsTreeSelectValue` | `null` | Supports `[(value)]` and Angular forms. |
| `multiple` | `boolean` | `false` | Single node selection or checkbox leaf selection. |
| `expandedIds` (two-way) | `readonly string[]` | `[]` | Expanded branch ids. |
| `query` (two-way) | `string` | `""` | Filter text. |
| `open` (two-way) | `boolean` | `false` | Controls the overlay panel. |
| `label`, `hint`, `error` | `string \| undefined` | `undefined` | Form label, helper text, and error text. |
| `placeholder` | `string` | `Select an option` | Shown when there is no selection. |
| `ariaLabel` | `string \| undefined` | `undefined` | Fallback name for the panel list when no visible `label` exists. |
| `filterLabel`, `filterPlaceholder` | `string` | `Filter`, `Search nodes` | Accessible label and placeholder for the search input. |
| `emptyText`, `noResultsText` | `string` | `No options`, `No matches` | Empty and filtered-empty messages. |
| `maxHeight` | `string` | `30vh` | Maximum height of the panel list. |
| `showFilter` | `boolean` | `true` | Renders the search input. |
| `showSummary` | `boolean` | `false` | Renders `ds-checkbox-tree-summary` for multiple selection. |
| `showCounts` | `boolean` | `true` | Shows selected and total counts on multiple-selection branches. |
| `clearable` | `boolean` | `false` | Shows the clear button when a value is selected. |
| `clearLabel` | `string` | `Clear selection` | Accessible label for the clear button. |
| `disabled`, `readonly`, `required`, `invalid` | `boolean` | `false` | Form states; `readonly` blocks selection changes and opening. |
| `size` | `DsSize \| undefined` | `undefined` | Inherits surrounding density when omitted. |
| `id` | `string \| undefined` | `undefined` | Base id generated when omitted. |
| `placement` | `DsOverlayPlacement` | `bottom-start` | Panel placement. |

### Outputs

| Name | Type | Notes |
| --- | --- | --- |
| `changed` | `DsTreeSelectValue` | When selection or clearing changes the value. |
| `opened`, `closed` | `void` | When the panel opens or closes. |
| `cleared` | `void` | When the clear button is activated. |
| `focused`, `blurred` | `FocusEvent` | When the trigger receives or loses focus. |

### Behavior

Single selection selects a node, commits the value, closes the panel, and returns focus to the trigger; multiple selection toggles cascading leaf selection and keeps the panel open.
The panel is a `role="dialog"` opened through `DsOverlayService` for placement, Escape dismissal, and outside pointer dismissal; closing by any route resets `open` and emits `closed`.
Opening clears `query`, emits `opened`, and focuses the search input, and the trigger opens on click or ArrowDown.
Clearing commits `[]` for multiple selection and `null` for single selection, emits `cleared`, and focuses the trigger.
Selection, clearing, and opening are ignored when disabled, readonly, or (for single selection) when the node is disabled.
