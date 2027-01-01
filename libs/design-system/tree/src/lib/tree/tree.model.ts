import {
    DsTreeCreateEvent,
    DsTreeDeleteEvent,
    DsTreeDropPosition,
    DsTreeItem,
    DsTreeMoveEvent,
    DsTreeRenameEvent,
} from "./tree.types";
import {
    DsTreeViewNode,
    collectTreeIds,
    findTreeItem,
    moveTreeItem,
    removeTreeItem,
    updateTreeItem,
} from "./utils/tree.utils";

export interface DsTreeModelOptions {
    readonly nodes: () => readonly DsTreeItem[];
    readonly setNodes: (nodes: readonly DsTreeItem[]) => void;
    readonly expandedIds: () => readonly string[];
    readonly setExpandedIds: (ids: readonly string[]) => void;
    readonly selectedId: () => string | null;
    readonly setSelectedId: (id: string | null) => void;
    readonly editingId: () => string | null;
    readonly setEditingId: (id: string | null) => void;
    readonly visibleNodes: () => readonly DsTreeViewNode[];
    readonly isDisabled: () => boolean;
    readonly isReadonly: () => boolean;
    readonly isEditable: () => boolean;
    readonly dropInside: () => boolean;
    readonly createItem: (parentId: string | null) => DsTreeItem;
    readonly expandId: (id: string) => void;
    readonly beginEditing: (item: DsTreeItem) => void;
    readonly focusNodeAfterRender: (nodeId: string) => void;
    readonly clearFocused: () => void;
    readonly onCreated: (event: DsTreeCreateEvent) => void;
    readonly onRenamed: (event: DsTreeRenameEvent) => void;
    readonly onDeleted: (event: DsTreeDeleteEvent) => void;
    readonly onMoved: (event: DsTreeMoveEvent) => void;
}

export class DsTreeModelController {
    constructor(private readonly options: DsTreeModelOptions) {}

    addNode(parentId: string | null = null): DsTreeItem | null {
        if (this.options.isDisabled() || this.options.isReadonly()) {
            return null;
        }

        const item = this.options.createItem(parentId);
        const nodes = this.options.nodes();
        let next: readonly DsTreeItem[];
        if (parentId === null) {
            next = [...nodes, item];
        } else {
            if (!findTreeItem(nodes, parentId)) {
                return null;
            }
            next = updateTreeItem(nodes, parentId, (target) => ({
                ...target,
                children: [...(target.children ?? []), item],
            }));
            this.options.expandId(parentId);
        }

        this.options.setNodes(next);
        this.options.setSelectedId(item.id);
        this.options.onCreated({ item, parentId, items: next });
        if (this.options.isEditable()) {
            this.options.beginEditing(item);
        } else {
            this.options.focusNodeAfterRender(item.id);
        }
        return item;
    }

    renameNode(id: string, label: string): boolean {
        if (this.options.isDisabled() || this.options.isReadonly()) {
            return false;
        }
        const trimmed = label.trim();
        if (!trimmed) {
            return false;
        }
        const location = findTreeItem(this.options.nodes(), id);
        if (!location) {
            return false;
        }
        if (location.item.label === trimmed) {
            return true;
        }

        const updated: DsTreeItem = { ...location.item, label: trimmed };
        const next = updateTreeItem(this.options.nodes(), id, () => updated);
        this.options.setNodes(next);
        this.options.onRenamed({
            item: updated,
            label: trimmed,
            previousLabel: location.item.label,
            items: next,
        });
        return true;
    }

    deleteNode(id: string): boolean {
        if (this.options.isDisabled() || this.options.isReadonly()) {
            return false;
        }
        const location = findTreeItem(this.options.nodes(), id);
        if (!location) {
            return false;
        }
        const removal = removeTreeItem(this.options.nodes(), id);
        if (!removal) {
            return false;
        }

        const removedIds = collectTreeIds([removal.removed]);
        const expanded = this.options.expandedIds();
        const nextExpanded = expanded.filter(
            (expandedId) => !removedIds.has(expandedId),
        );
        if (nextExpanded.length !== expanded.length) {
            this.options.setExpandedIds(nextExpanded);
        }

        const selected = this.options.selectedId();
        if (selected !== null && removedIds.has(selected)) {
            this.options.setSelectedId(location.parentId);
        }
        const editing = this.options.editingId();
        if (editing !== null && removedIds.has(editing)) {
            this.options.setEditingId(null);
        }

        const removedIndex = this.options
            .visibleNodes()
            .findIndex((node) => node.id === id);
        this.options.setNodes(removal.items);
        this.options.onDeleted({
            item: removal.removed,
            parentId: removal.parentId,
            items: removal.items,
        });

        const nextVisible = this.options.visibleNodes();
        const focusTarget =
            nextVisible[removedIndex] ?? nextVisible[removedIndex - 1] ?? null;
        if (focusTarget) {
            this.options.focusNodeAfterRender(focusTarget.id);
        } else {
            this.options.clearFocused();
        }
        return true;
    }

    moveNode(
        itemId: string,
        targetId: string,
        position: DsTreeDropPosition,
    ): boolean {
        if (
            this.options.isDisabled() ||
            this.options.isReadonly() ||
            itemId === targetId
        ) {
            return false;
        }
        if (position === "inside" && !this.options.dropInside()) {
            return false;
        }
        const source = findTreeItem(this.options.nodes(), itemId);
        if (!source || !findTreeItem(this.options.nodes(), targetId)) {
            return false;
        }

        const next = moveTreeItem(
            this.options.nodes(),
            itemId,
            targetId,
            position,
        );
        if (!next) {
            return false;
        }

        this.options.setNodes(next);
        if (position === "inside") {
            this.options.expandId(targetId);
        }
        this.options.onMoved({
            item: source.item,
            itemId,
            targetId,
            position,
            items: next,
        });
        this.options.focusNodeAfterRender(itemId);
        return true;
    }
}
