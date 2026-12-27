# Design System Tree Components

The tree component is exported by `@design-system/tree`.
It shares the component conventions and density behavior documented in [design-system-components.md](../../ui/docs/design-system-components.md).

## Exported symbols

`src/index.ts` re-exports:

- Components: `DsTree`
- Directives: `DsTreeStart`, `DsTreeEnd`
- Types: `DsTreeItem`, `DsTreeItemFactory`, `DsTreeDropPosition`, `DsTreeCreateEvent`, `DsTreeRenameEvent`, `DsTreeDeleteEvent`, `DsTreeMoveEvent`, `DsTreeToggleEvent`, `DsTreeSlotContext`

```ts
import { DsTree, DsTreeEnd, DsTreeStart } from "@design-system/tree";
import type { DsTreeItem } from "@design-system/tree";
```

## `ds-tree`

Configurable hierarchical tree with optional drag-and-drop reordering, inline CRUD editing, and parent-provided start and end node items.
`DsTree` is the public orchestrator: it owns the inputs, outputs, two-way models, public CRUD methods, row state, and controller wiring, and renders each visible node through the internal `DsTreeNode` row component.

### Component structure

The tree component family lives under `libs/design-system/tree/src/lib/tree/`:

- `tree.ts`, `tree.html`, `tree.scss` - public `DsTree` orchestrator. The template renders the scrollable panel, empty state, `role="tree"` list, and root add footer. The class derives `DsTreeViewNode` entries into `DsTreeNodeView` rows and delegates row rendering and DOM events to `DsTreeNode`.
- `component/tree-node/tree-node.ts`, `tree-node.html`, `tree-node.scss` - internal `DsTreeNode` row component mounted as `li[ds-tree-node]`. It renders one `role="treeitem"` row with its ARIA attributes, drag handle, expand toggle, start and end slots, icon, label or inline rename input, and CRUD action buttons, then emits semantic row events to `DsTree`. It is not exported from the package.
- `component/tree-node/tree-node.types.ts` - internal `DsTreeNodeView`, `DsTreeNodeSlots`, and `DsTreeNodeLabels` shapes passed from `DsTree` to `DsTreeNode`.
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
