# Design System Tree Components

The tree components and shared hierarchy core are exported by `@design-system/tree`.
It shares the component conventions and density behavior documented in [design-system-components.md](../../ui/docs/design-system-components.md).

## Exported symbols

`src/index.ts` re-exports:

- Components: `DsTree`, `DsCheckboxTree`, `DsCheckboxTreeSummary`, `DsTreeSelect`
- Directives: `DsTreeStart`, `DsTreeEnd`
- Types: `DsTreeItem`, `DsTreeItemFactory`, `DsTreeDropPosition`, `DsTreeCreateEvent`, `DsTreeRenameEvent`, `DsTreeDeleteEvent`, `DsTreeMoveEvent`, `DsTreeToggleEvent`, `DsTreeSlotContext`, `DsTreeNode`, `DsCheckboxTreeSelectedItem`, `DsCheckboxTreeSelection`, `DsCheckboxTreeChange`, `DsCheckboxTreeSummaryGroup`, `DsTreeSelectValue`
- Hierarchy core: `DsHierarchyNode`, `DsHierarchyViewNode`, `buildHierarchyView`, `collectHierarchyIds`, `indexHierarchyNodes`, `computeHierarchyRollup`, `resolveHierarchyKeydown`, `findFirstHierarchyChild`, `findHierarchyTypeaheadMatch`

```ts
import {
    DsTree,
    DsTreeEnd,
    DsTreeStart,
    DsCheckboxTree,
    DsCheckboxTreeSummary,
    DsTreeSelect,
} from "@design-system/tree";
import type { DsTreeItem, DsTreeNode } from "@design-system/tree";
```

## `ds-tree`

Configurable hierarchical tree with optional drag-and-drop reordering, inline CRUD editing, and parent-provided start and end node items.
`DsTree` is the public orchestrator: it owns the inputs, outputs, two-way models, public CRUD methods, row state, and controller wiring, and renders each visible node through the internal `DsTreeNode` row component.

### Component structure

The tree component family lives under `libs/design-system/tree/src/lib/tree/`:

- `tree.ts`, `tree.html`, `tree.scss` - public `DsTree` orchestrator. The template renders the scrollable panel, empty state, `role="tree"` list, and root add footer. The class derives `DsTreeViewNode` entries into `DsTreeNodeView` rows and delegates row rendering and DOM events to `DsTreeNode`.
- `components/tree-node/tree-node.ts`, `tree-node.html`, `tree-node.scss` - internal `DsTreeNode` row component mounted as `li[ds-tree-node]`. It renders one `role="treeitem"` row with its ARIA attributes, drag handle, expand toggle, start and end slots, icon, label or inline rename input, and CRUD action buttons, then emits semantic row events to `DsTree`. It is not exported from the package.
- `components/tree-node/tree-node.types.ts` - internal `DsTreeNodeView`, `DsTreeNodeSlots`, and `DsTreeNodeLabels` shapes passed from `DsTree` to `DsTreeNode`.
- `tree.drag.ts` - `DsTreeDragController` for HTML5 drag and pointer and touch drag, drop target and position calculation, and move requests.
- `tree.keyboard.ts` - `DsTreeKeyboardController` for roving focus navigation, typeahead, and keyboard CRUD and move shortcuts.
- `tree.model.ts` - `DsTreeModelController` for immutable add, rename, delete, and move operations and event payloads.
- `tree.slots.ts` - `DsTreeStart` and `DsTreeEnd` slot directives.
- `tree.types.ts` - public node, event, drop position, and slot context types.
- `tree.utils.ts` - pure tree view building, item lookup, mutation, element id, interactive target, and slot context helpers shared by the orchestrator and row component.

### Node model

`DsTreeItem` fields:

- `id: string` - required unique identifier used for tracking, expansion, selection, and drag-and-drop.
- `label: string` - required visible node label used for rename editing and typeahead.
- `children?: readonly DsTreeItem[]` - optional nested child nodes.
- `icon?: string` - optional icon name rendered before the label.
- `disabled?: boolean` - disables selection, editing, dragging, and built-in actions for this node.
- `draggable?: boolean` - per-node drag override; `false` prevents dragging even when the tree is draggable.
- `showStartItems?: boolean` - per-node left-aligned slot toggle; `false` hides the `dsTreeStart` template for this node.
- `showEndItems?: boolean` - per-node right-aligned slot toggle; `false` hides the `dsTreeEnd` template for this node.
- `canAddChild?: boolean` - per-node override for the creatable action; `false` hides the add child action.
- `canEdit?: boolean` - per-node override for the editable action; `false` hides the rename action.
- `canDelete?: boolean` - per-node override for the deletable action; `false` hides the delete action.

Extra properties on node objects are preserved when the component moves or renames nodes.

### Inputs

| Kind          | Name             | Type                             | Notes                                                                                            |
| ------------- | ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------------ |
| Input (2-way) | `nodes`          | `readonly DsTreeItem[]`          | Default `[]`; updated by CRUD and drag-and-drop, supports `[(nodes)]`.                           |
| Input (2-way) | `expandedIds`    | `readonly string[]`              | Default `[]`; ids of expanded nodes, supports `[(expandedIds)]`.                                 |
| Input (2-way) | `selectedId`     | `string \| null`                 | Default `null`; selected node id, supports `[(selectedId)]`.                                     |
| Input         | `draggable`      | `boolean`                        | Default `true`; enables drag-and-drop and keyboard move shortcuts.                               |
| Input         | `dropInside`     | `boolean`                        | Default `true`; allows dropping a node inside another node to reparent it.                       |
| Input         | `creatable`      | `boolean`                        | Default `false`; shows add child and root add actions.                                           |
| Input         | `editable`       | `boolean`                        | Default `false`; shows rename actions and inline rename input.                                   |
| Input         | `deletable`      | `boolean`                        | Default `false`; shows delete actions.                                                           |
| Input         | `showStartItems` | `boolean`                        | Default `true`; tree-level toggle for the left-aligned `dsTreeStart` slot.                       |
| Input         | `showEndItems`   | `boolean`                        | Default `true`; tree-level toggle for the right-aligned `dsTreeEnd` slot.                        |
| Input         | `showAddRoot`    | `boolean`                        | Default `true`; shows the footer add root action when `creatable` is enabled.                    |
| Input         | `disabled`       | `boolean`                        | Default `false`; disables interaction and keyboard focus, and dims the tree.                     |
| Input         | `readonly`       | `boolean`                        | Default `false`; blocks CRUD, drag-and-drop, and keyboard editing while keeping navigation.      |
| Input         | `size`           | `DsSize \| undefined`            | Default `undefined`; inherits surrounding density when omitted.                                  |
| Input         | `maxHeight`      | `string \| undefined`            | Default `undefined`; sets the scrollable tree panel max-height.                                  |
| Input         | `ariaLabel`      | `string`                         | Default `Tree`; accessible name for the `role="tree"` list.                                      |
| Input         | `emptyText`      | `string`                         | Default `No items`; empty state text.                                                            |
| Input         | `addItemLabel`   | `string`                         | Default `Add item`; root add button text.                                                        |
| Input         | `addChildLabel`  | `string`                         | Default `Add child`; accessible label prefix for node add actions.                               |
| Input         | `renameLabel`    | `string`                         | Default `Rename`; accessible label prefix for rename actions and rename input.                   |
| Input         | `deleteLabel`    | `string`                         | Default `Delete`; accessible label prefix for delete actions.                                    |
| Input         | `newItemLabel`   | `string`                         | Default `New item`; default label for created nodes and placeholder for rename input.            |
| Input         | `itemFactory`    | `DsTreeItemFactory \| undefined` | Default `undefined`; optional `(parentId) => DsTreeItem` factory for created nodes and payloads. |

### Outputs

| Kind   | Name         | Type                | Notes                                                                                              |
| ------ | ------------ | ------------------- | -------------------------------------------------------------------------------------------------- |
| Output | `nodeCreate` | `DsTreeCreateEvent` | Emitted after a node is created; includes the item, parent id, and resulting nodes.                |
| Output | `nodeRename` | `DsTreeRenameEvent` | Emitted after a label change; includes the updated item, new and previous labels, and nodes.       |
| Output | `nodeDelete` | `DsTreeDeleteEvent` | Emitted after a node or subtree is deleted; includes the removed item, parent id, and nodes.       |
| Output | `nodeMove`   | `DsTreeMoveEvent`   | Emitted after a drag or keyboard move; includes the item, item id, target id, position, and nodes. |
| Output | `nodeSelect` | `DsTreeItem`        | Emitted when a node is selected by click or keyboard.                                              |
| Output | `nodeToggle` | `DsTreeToggleEvent` | Emitted when a node expands or collapses; includes the item and expanded state.                    |

### Public methods

- `addNode(parentId?: string | null): DsTreeItem | null` creates a root node or child node, selects it, starts inline editing when `editable` is enabled, emits `nodeCreate`, and returns the created item.
- `renameNode(id: string, label: string): boolean` trims and applies a non-empty label, emits `nodeRename`, and returns whether the node changed.
- `deleteNode(id: string): boolean` deletes the node and its subtree, cleans expansion and editing state, moves focus to the next visible node, emits `nodeDelete`, and returns whether the node existed.
- `moveNode(itemId: string, targetId: string, position: DsTreeDropPosition): boolean` moves a node before, after, or inside a target, emits `nodeMove`, and returns whether the move was valid.

Methods respect `disabled` and `readonly` but are otherwise available for programmatic CRUD regardless of the UI flag inputs.
`itemFactory` receives the parent id and can return a node with application-specific fields; ids must be unique in the tree.

### Node slot templates

Provide components aligned to the left (inline start) of each node with `dsTreeStart` and components aligned to the right (inline end) with `dsTreeEnd`.
Both directives are placed on `ng-template` elements projected into `ds-tree` and receive the node item as the implicit context.

```html
<ds-tree
    [(nodes)]="nodes"
    [(expandedIds)]="expandedIds"
    [creatable]="true"
    [editable]="true"
    [deletable]="true"
>
    <ng-template dsTreeStart let-node let-level="level">
        <ds-badge variant="info" [label]="node.label" />
    </ng-template>
    <ng-template dsTreeEnd let-node>
        <ds-badge variant="outline" [label]="node.children?.length ?? 0" />
    </ng-template>
</ds-tree>
```

`DsTreeSlotContext` exposes `$implicit` and `node` for the current `DsTreeItem`, `level` as the zero-based depth, `expanded` as the expansion state, and `hasChildren` for whether the node has children.
Start items render after the expand spacer and end items render before the built-in CRUD actions.
The tree-level `showStartItems` and `showEndItems` inputs and per-node `showStartItems` and `showEndItems` fields control whether each slot renders for a node.
Clicks inside the slot containers do not select the row, so interactive components in slots work without triggering selection.

### CRUD behavior

When `creatable`, `editable`, or `deletable` are enabled, each node row shows the matching ghost icon buttons aligned to the right.
Add child creates a new node as the last child of the target node, expands the parent, selects the new node, and starts inline editing with a `ds-input` rename field.
Root add shows a footer button controlled by `showAddRoot` and creates a new root node.
Rename replaces the label with an inline input that commits on Enter or blur and cancels on Escape.
Delete removes the node and its subtree and moves focus to the next visible node or the previous one when the deleted node was last.
Escape clears the inline edit without changing the label, and an empty submitted label is ignored.
All created and updated nodes preserve any extra fields on the existing node objects.

### Drag-and-drop behavior

Draggable rows use pointer events with `pointerdown`, `pointermove`, `pointerup`, and `pointercancel` alongside the shared `ds-drag-handle` primitive when `draggable` is enabled, so touch and pen dragging work as well as mouse dragging.
Dragging over another node shows an insertion line before or after the row, or an inside highlight when the pointer is over the middle third of the row.
When `dropInside` is `false`, only before and after positions are offered.
Dropping a node inside another node appends it as the last child and expands the target.
A node cannot be dropped onto itself or into its own descendant, and disabled or readonly targets reject drops.
Dragging is blocked from interactive targets such as buttons and inputs.

### Keyboard support

- Arrow Down and Arrow Up move focus between visible nodes.
- Home and End move focus to the first and last visible nodes.
- Arrow Right expands a collapsed branch or moves focus into the first child; Arrow Left collapses an expanded branch or moves focus to the parent.
- Enter selects the focused node.
- Space toggles expansion for branches and selects leaves.
- F2 starts inline rename when editing is allowed.
- Delete deletes the focused node when deletion is allowed.
- Insert adds a child to the focused node when creation is allowed.
- Alt+Arrow Up and Alt+Arrow Down move the focused node before the previous sibling or after the next sibling.
- Alt+Arrow Right indents the focused node into the previous sibling when `dropInside` is enabled.
- Alt+Arrow Left outdents the focused node to become a sibling after its parent.
- Typing a printable character moves focus to the next visible node whose label starts with the typed prefix.
- Disabled trees are not keyboard reachable, and buttons or inputs inside rows keep their own keyboard behavior.

### Accessibility and density

The tree uses `role="tree"`, `role="treeitem"`, `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded`, `aria-selected`, `aria-disabled`, and a roving `tabindex`.
Each `DsTreeNode` host is the `<li>` treeitem itself, so `role="treeitem"` rows remain direct children of the `role="tree"` list.
Icon-only actions expose labels composed from the label inputs and the node label.
The tree inherits the surrounding density and accepts `size="sm" | "md" | "lg"` for a local density override; row height, spacing, icons, and action buttons scale with the density tokens.
Rows and expand toggles use touch-sized hit areas on coarse pointers, and drag handles use the shared square touch target.
Hover styling is gated behind `hover: hover`, while selected, focused, and drag states remain visible on touch.
All styling uses semantic `--ds-*` tokens, shared focus and truncate mixins, reduced-motion transitions, and works with every token library in light and dark color schemes.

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

## `ds-tree-select`

Dropdown tree selector that implements `ControlValueAccessor` and supports single or multiple selection in a portaled panel.
`DsTreeSelectValue` is `string | readonly string[] | null`.

| Kind   | Name                                          | Type                          | Notes                                                                           |
| ------ | --------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------- |
| Input  | `nodes`                                       | `readonly DsTreeNode[]`       | Default `[]`; hierarchical data source.                                         |
| Input  | `value`                                       | `DsTreeSelectValue` (two-way) | Default `null`; supports `[(value)]` and Angular forms.                         |
| Input  | `multiple`                                    | `boolean`                     | Default `false`; single node selection or checkbox leaf selection.              |
| Input  | `expandedIds`                                 | `readonly string[]` (two-way) | Default `[]`; expanded branch ids.                                              |
| Input  | `query`                                       | `string` (two-way)            | Default `""`; filter text.                                                      |
| Input  | `open`                                        | `boolean` (two-way)           | Default `false`; controls the overlay panel.                                    |
| Input  | `label`, `hint`, `error`                      | `string \| undefined`         | Form label, helper text, and error text.                                        |
| Input  | `placeholder`                                 | `string`                      | Default `Select an option`; shown when there is no selection.                   |
| Input  | `filterLabel`, `filterPlaceholder`            | `string`                      | Accessible label and placeholder for the search input.                          |
| Input  | `emptyText`, `noResultsText`                  | `string`                      | Empty and filtered-empty messages.                                              |
| Input  | `showFilter`                                  | `boolean`                     | Default `true`; renders the search input.                                       |
| Input  | `showSummary`                                 | `boolean`                     | Default `false`; renders `ds-checkbox-tree-summary` for multiple selection.     |
| Input  | `showCounts`                                  | `boolean`                     | Default `true`; shows selected and total counts on multiple-selection branches. |
| Input  | `clearable`                                   | `boolean`                     | Default `false`; shows the clear button when a value is selected.               |
| Input  | `disabled`, `readonly`, `required`, `invalid` | `boolean`                     | Form states; readonly blocks selection changes.                                 |
| Input  | `size`                                        | `DsSize \| undefined`         | Inherits surrounding density when omitted.                                      |
| Input  | `placement`                                   | `DsOverlayPlacement`          | Default `bottom-start`; panel placement.                                        |
| Output | `changed`                                     | `DsTreeSelectValue`           | Emitted when selection or clearing changes the value.                           |
| Output | `opened`, `closed`                            | `void`                        | Emitted when the panel opens or closes.                                         |
| Output | `cleared`                                     | `void`                        | Emitted when the clear button is activated.                                     |
| Output | `focused`, `blurred`                          | `FocusEvent`                  | Emitted when the trigger receives or loses focus.                               |

Single selection selects a node and closes the panel; multiple selection toggles cascading leaf selection and keeps the panel open. Search focuses on open, and the panel uses the shared overlay service for placement, Escape dismissal, and outside pointer dismissal.
