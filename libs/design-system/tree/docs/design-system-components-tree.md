# Design System Tree Components

`@design-system/tree` provides the draggable, editable `ds-tree` component and the shared hierarchy core that flattens hierarchies into keyboard-navigable view rows.
Checkbox tree, checkbox tree summary, and tree select are documented in [design-system-components-checkbox-tree.md](./design-system-components-checkbox-tree.md).
Component conventions, density, and responsive and touch behavior live in [design-system-components.md](../../ui/docs/design-system-components.md).

## Exported symbols

`src/index.ts` re-exports every symbol from `lib/tree`, `lib/core/hierarchy-core`, `lib/checkbox-tree`, and `lib/tree-select`.

- Tree component: `DsTree`
- Tree slot directives: `DsTreeStart`, `DsTreeEnd`
- Tree types: `DsTreeItem`, `DsTreeItemFactory`, `DsTreeDropPosition`, `DsTreeCreateEvent`, `DsTreeRenameEvent`, `DsTreeDeleteEvent`, `DsTreeMoveEvent`, `DsTreeToggleEvent`, `DsTreeSlotContext`
- Hierarchy core: `DsHierarchyNode`, `DsHierarchyViewNode`, `DsHierarchyKeydownAction`, `buildHierarchyView`, `collectHierarchyIds`, `indexHierarchyNodes`, `computeHierarchyRollup`, `resolveHierarchyKeydown`, `isHierarchyNavigationKey`, `findFirstHierarchyChild`, `findHierarchyTypeaheadMatch`

Checkbox tree, checkbox tree summary, tree select, and their types live in the [checkbox tree document](./design-system-components-checkbox-tree.md#exported-symbols).

```ts
import { DsTree, DsTreeEnd, DsTreeStart } from "@design-system/tree";
import type { DsTreeItem } from "@design-system/tree";
```

## Shared hierarchy core

`lib/core/hierarchy-core` exposes generic helpers over `DsHierarchyNode<T>`, which is `{ id, data, children?, disabled? }`, for `ds-tree`, `ds-tree-select`, and `@design-system/data` tree tables.

- `buildHierarchyView(nodes, expandedIds)` returns visible `DsHierarchyViewNode<T>` entries carrying `node`, `id`, `parentId`, `level`, `index`, `setSize`, `hasChildren`, `isLeaf`, and `isExpanded`.
- `indexHierarchyNodes(nodes)` returns an id to node map, `collectHierarchyIds(nodes)` returns a set of all ids, and `computeHierarchyRollup(nodes, resolve)` returns bottom-up values keyed by id.
- `resolveHierarchyKeydown`, `isHierarchyNavigationKey`, `findFirstHierarchyChild`, and `findHierarchyTypeaheadMatch` cover shared keyboard behavior and typeahead.

## `ds-tree`

Configurable hierarchical tree with optional drag-and-drop reordering, inline CRUD editing, and parent-provided start and end node items.

### When to use

- Use for editable, reorderable, or navigable hierarchies such as workspaces, folders, or categories.

### Node model

`DsTreeItem` fields:

- `id: string` - required unique id for tracking, expansion, selection, and drag-and-drop.
- `label: string` - required visible label for rename editing and typeahead.
- `children?: readonly DsTreeItem[]` - nested child nodes.
- `icon?: string` - icon name rendered before the label.
- `disabled?: boolean` - disables selection, editing, dragging, and built-in actions for the node.
- `draggable?: boolean` - `false` prevents dragging even when the tree is draggable.
- `showStartItems?: boolean`, `showEndItems?: boolean` - `false` hides the `dsTreeStart` or `dsTreeEnd` slot for the node.
- `canAddChild?: boolean`, `canEdit?: boolean`, `canDelete?: boolean` - `false` hides the add child, rename, or delete action.

### Inputs

| Name                    | Type                             | Default     | Notes                                                      |
| ----------------------- | -------------------------------- | ----------- | ---------------------------------------------------------- |
| `nodes` (two-way)       | `readonly DsTreeItem[]`          | `[]`        | Updated by CRUD and drag; supports `[(nodes)]`.            |
| `expandedIds` (two-way) | `readonly string[]`              | `[]`        | Expanded node ids; supports `[(expandedIds)]`.             |
| `selectedId` (two-way)  | `string \| null`                 | `null`      | Selected node id; supports `[(selectedId)]`.               |
| `draggable`             | `boolean`                        | `true`      | Enables drag-and-drop and keyboard moves.                  |
| `dropInside`            | `boolean`                        | `true`      | Allows dropping a node inside another to reparent it.      |
| `creatable`             | `boolean`                        | `false`     | Shows add child and root add actions.                      |
| `editable`              | `boolean`                        | `false`     | Shows rename actions and the inline rename input.          |
| `deletable`             | `boolean`                        | `false`     | Shows delete actions.                                      |
| `showStartItems`        | `boolean`                        | `true`      | Tree toggle for the left-aligned `dsTreeStart` slot.       |
| `showEndItems`          | `boolean`                        | `true`      | Tree toggle for the right-aligned `dsTreeEnd` slot.        |
| `showAddRoot`           | `boolean`                        | `true`      | Shows the footer add root action when `creatable`.         |
| `disabled`              | `boolean`                        | `false`     | Disables interaction and keyboard focus; dims the tree.    |
| `readonly`              | `boolean`                        | `false`     | Blocks CRUD, drag, and keyboard editing; keeps navigation. |
| `size`                  | `DsSize \| undefined`            | `undefined` | Inherits surrounding density when omitted.                 |
| `maxHeight`             | `string \| undefined`            | `undefined` | Scrollable tree panel max-height.                          |
| `ariaLabel`             | `string`                         | `Tree`      | Accessible name for the `role="tree"` list.                |
| `emptyText`             | `string`                         | `No items`  | Empty state text.                                          |
| `addItemLabel`          | `string`                         | `Add item`  | Root add button text.                                      |
| `addChildLabel`         | `string`                         | `Add child` | Accessible label prefix for add actions.                   |
| `renameLabel`           | `string`                         | `Rename`    | Label prefix for rename actions and rename input.          |
| `deleteLabel`           | `string`                         | `Delete`    | Accessible label prefix for delete actions.                |
| `newItemLabel`          | `string`                         | `New item`  | Created node label and rename input placeholder.           |
| `itemFactory`           | `DsTreeItemFactory \| undefined` | `undefined` | `(parentId: string \| null) => DsTreeItem` for new nodes.  |

### Outputs

| Name         | Type                | Notes                                                            |
| ------------ | ------------------- | ---------------------------------------------------------------- |
| `nodeCreate` | `DsTreeCreateEvent` | After creation; carries `item`, `parentId`, `items`.             |
| `nodeRename` | `DsTreeRenameEvent` | After a label change; `item`, `label`, `previousLabel`, `items`. |
| `nodeDelete` | `DsTreeDeleteEvent` | After a delete; carries `item`, `parentId`, `items`.             |
| `nodeMove`   | `DsTreeMoveEvent`   | After a move; `item`, `itemId`, `targetId`, `position`, `items`. |
| `nodeSelect` | `DsTreeItem`        | When a node is selected by click or keyboard.                    |
| `nodeToggle` | `DsTreeToggleEvent` | When a node expands or collapses; `item`, `expanded`.            |

### Public methods

- `addNode(parentId: string | null = null): DsTreeItem | null` creates and selects a root or child node, expands the parent, edits inline when `editable` is enabled or otherwise focuses the new row, emits `nodeCreate`, and returns the item.
- `renameNode(id: string, label: string): boolean` trims the label and emits `nodeRename`; returns `true` when the node exists and is not blocked, and emits nothing for a blank or unchanged label.
- `deleteNode(id: string): boolean` deletes the node and its subtree, prunes `expandedIds`, resets `selectedId` to the parent when the selection was removed, clears editing state, focuses the next visible node or the previous one when the deleted node was last, and emits `nodeDelete`.
- `moveNode(itemId: string, targetId: string, position: DsTreeDropPosition): boolean` moves a node `before`, `after`, or `inside` a target, expands an inside target, emits `nodeMove`, and returns whether the move was valid.

Methods do nothing when `disabled` or `readonly` is set, and otherwise work for programmatic CRUD regardless of the `creatable`, `editable`, and `deletable` UI flags.
`itemFactory` receives the parent id, or `null` for a root node, so it can add application-specific fields; ids must be unique in the tree.

### Node slot templates

Provide components aligned to the left (inline start) of each node with `dsTreeStart` and components aligned to the right (inline end) with `dsTreeEnd`.
Both directives sit on `ng-template` elements projected into `ds-tree` and receive the node item as the implicit context.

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

`DsTreeSlotContext` exposes `$implicit` and `item` for the current `DsTreeItem`, zero-based `level`, `expanded`, and `hasChildren`.
Start items render after the expand toggle and before the node icon; end items render after the label and before the built-in CRUD actions.
Tree-level and per-node `showStartItems` and `showEndItems` control whether each slot renders.
Clicks inside the slot containers do not select the row, so interactive components in slots work without triggering selection.

### CRUD behavior

When `creatable`, `editable`, or `deletable` are enabled, each node row shows the matching ghost icon buttons aligned to the right.
Add child creates a new node as the last child of the target, expands the parent, selects the new node, and starts inline editing with a `ds-input` rename field.
Root add shows a footer button controlled by `showAddRoot` and creates a new root node.
Rename replaces the label with an inline input that commits on Enter or blur and cancels on Escape; an empty submitted label is ignored.
Delete removes the node and its subtree and moves focus to the next visible node or the previous one when the deleted node was last.
All created and updated nodes preserve any extra fields on the existing node objects.

### Drag-and-drop behavior

Draggable rows carry native HTML5 `draggable` with `dragstart`, `dragover`, `dragleave`, `drop`, and `dragend` handling for mouse dragging, while the shared `ds-drag-handle` primitive drives pen and touch dragging through pointer events.
Dragging over another node shows an insertion line before or after the row, or an inside highlight when the pointer is in the central half of the row.
When `dropInside` is `false`, only before and after positions are offered, split at the row midpoint.
Dropping a node inside another node appends it as the last child and expands the target.
A node cannot be dropped onto itself or into its own descendant, and disabled or readonly trees and disabled nodes reject drops.
Drag starts are blocked from interactive targets such as buttons and inputs.

### Keyboard support

- Arrow Down and Arrow Up move between visible nodes; Home and End move to the first and last visible nodes.
- Arrow Right expands a collapsed branch and focuses its first child, or focuses the first child of an expanded branch; Arrow Left collapses an expanded branch or focuses the parent.
- Enter selects the focused node; Space toggles expansion for branches and selects leaves.
- F2 starts inline rename when editing is allowed; Delete deletes the focused node when deletion is allowed; Insert adds a child when creation is allowed.
- Alt+Arrow Up and Alt+Arrow Down move the focused node before the previous sibling or after the next sibling.
- Alt+Arrow Right indents the focused node into the previous sibling when `dropInside` is enabled; Alt+Arrow Left outdents it after its parent.
- Typing printable characters moves focus to the next visible node whose label starts with the typed prefix within a 500 ms buffer.
- Disabled trees are not keyboard reachable, and buttons or inputs inside rows keep their own keyboard behavior.

### Accessibility and density

The tree uses `role="tree"`, `role="treeitem"`, `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded`, `aria-selected`, `aria-disabled`, and a roving `tabindex`.
Each `DsTreeNode` host is the `<li>` treeitem itself, so `role="treeitem"` rows remain direct children of the `role="tree"` list.
Icon-only actions and the rename input use accessible labels composed from `addChildLabel`, `renameLabel`, and `deleteLabel` plus the node label.
It inherits surrounding density and accepts `size="sm" | "md" | "lg"`; on coarse pointers rows and expand toggles use touch-sized hit areas, drag handles use the shared square touch target, and hover styling is gated behind `hover: hover`.
Styling uses semantic `--ds-*` tokens, shared focus and truncate mixins, and reduced-motion transitions.
