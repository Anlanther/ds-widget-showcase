import {
    DsTreeDropPosition,
    DsTreeItem,
    DsTreeSlotContext,
} from "./tree.types";

const INTERACTIVE_SELECTOR =
    "button, input, textarea, select, a, [contenteditable='true'], [data-ds-tree-no-drag]";

export function isTreeInteractiveTarget(event: Event): boolean {
    const target = event.target;
    if (!(target instanceof Element) || target === event.currentTarget) {
        return false;
    }
    return Boolean(target.closest(INTERACTIVE_SELECTOR));
}

export interface DsTreeViewNode {
    readonly item: DsTreeItem;
    readonly id: string;
    readonly parentId: string | null;
    readonly level: number;
    readonly index: number;
    readonly setSize: number;
    readonly hasChildren: boolean;
    readonly isExpanded: boolean;
    readonly isLeaf: boolean;
}

export interface DsTreeLocation {
    readonly item: DsTreeItem;
    readonly parentId: string | null;
    readonly index: number;
    readonly siblings: readonly DsTreeItem[];
}

export interface DsTreeRemoval {
    readonly items: readonly DsTreeItem[];
    readonly removed: DsTreeItem;
    readonly parentId: string | null;
    readonly index: number;
}

export function treeNodeElementId(treeId: string, nodeId: string): string {
    return `${treeId}-node-${encodeURIComponent(nodeId)}`;
}

export function treeRenameElementId(treeId: string, nodeId: string): string {
    return `${treeId}-rename-${encodeURIComponent(nodeId)}`;
}

export function treeSlotContext(node: DsTreeViewNode): DsTreeSlotContext {
    return {
        $implicit: node.item,
        item: node.item,
        level: node.level,
        expanded: node.isExpanded,
        hasChildren: node.hasChildren,
    };
}

export function buildTreeView(
    items: readonly DsTreeItem[],
    expandedIds: ReadonlySet<string>,
): readonly DsTreeViewNode[] {
    const nodes: DsTreeViewNode[] = [];

    const visit = (
        siblings: readonly DsTreeItem[],
        parentId: string | null,
        level: number,
    ): void => {
        siblings.forEach((item, index) => {
            const hasChildren = Boolean(
                item.children && item.children.length > 0,
            );
            const isExpanded = hasChildren && expandedIds.has(item.id);
            nodes.push({
                item,
                id: item.id,
                parentId,
                level,
                index,
                setSize: siblings.length,
                hasChildren,
                isExpanded,
                isLeaf: !hasChildren,
            });
            if (isExpanded && item.children) {
                visit(item.children, item.id, level + 1);
            }
        });
    };

    visit(items, null, 0);
    return nodes;
}

export function findTreeItem(
    items: readonly DsTreeItem[],
    id: string,
    parentId: string | null = null,
): DsTreeLocation | null {
    const index = items.findIndex((item) => item.id === id);
    if (index >= 0) {
        return {
            item: items[index],
            parentId,
            index,
            siblings: items,
        };
    }
    for (const item of items) {
        if (!item.children?.length) {
            continue;
        }
        const nested = findTreeItem(item.children, id, item.id);
        if (nested) {
            return nested;
        }
    }
    return null;
}

export function treeItemContains(item: DsTreeItem, id: string): boolean {
    if (item.id === id) {
        return true;
    }
    return (item.children ?? []).some((child) => treeItemContains(child, id));
}

export function collectTreeIds(
    items: readonly DsTreeItem[],
): ReadonlySet<string> {
    const ids = new Set<string>();

    const visit = (list: readonly DsTreeItem[]): void => {
        for (const item of list) {
            ids.add(item.id);
            if (item.children?.length) {
                visit(item.children);
            }
        }
    };

    visit(items);
    return ids;
}

export function updateTreeItem(
    items: readonly DsTreeItem[],
    id: string,
    update: (item: DsTreeItem) => DsTreeItem,
): readonly DsTreeItem[] {
    let changed = false;
    const next = items.map((item) => {
        if (item.id === id) {
            changed = true;
            return update(item);
        }
        if (item.children?.length) {
            const children = updateTreeItem(item.children, id, update);
            if (children !== item.children) {
                changed = true;
                return { ...item, children };
            }
        }
        return item;
    });
    return changed ? next : items;
}

export function removeTreeItem(
    items: readonly DsTreeItem[],
    id: string,
    parentId: string | null = null,
): DsTreeRemoval | null {
    const index = items.findIndex((item) => item.id === id);
    if (index >= 0) {
        return {
            items: [...items.slice(0, index), ...items.slice(index + 1)],
            removed: items[index],
            parentId,
            index,
        };
    }

    for (let itemIndex = 0; itemIndex < items.length; itemIndex += 1) {
        const item = items[itemIndex];
        if (!item.children?.length) {
            continue;
        }
        const nested = removeTreeItem(item.children, id, item.id);
        if (nested) {
            const nextItems = [...items];
            nextItems[itemIndex] = { ...item, children: nested.items };
            return { ...nested, items: nextItems };
        }
    }

    return null;
}

export function insertTreeItem(
    items: readonly DsTreeItem[],
    item: DsTreeItem,
    targetId: string,
    position: DsTreeDropPosition,
): readonly DsTreeItem[] {
    if (position === "inside") {
        return updateTreeItem(items, targetId, (target) => ({
            ...target,
            children: [...(target.children ?? []), item],
        }));
    }
    return insertSibling(items, item, targetId, position);
}

function insertSibling(
    items: readonly DsTreeItem[],
    item: DsTreeItem,
    targetId: string,
    position: "before" | "after",
): readonly DsTreeItem[] {
    const index = items.findIndex((entry) => entry.id === targetId);
    if (index >= 0) {
        const insertIndex = position === "before" ? index : index + 1;
        return [
            ...items.slice(0, insertIndex),
            item,
            ...items.slice(insertIndex),
        ];
    }

    let changed = false;
    const next = items.map((entry) => {
        if (!entry.children?.length) {
            return entry;
        }
        const children = insertSibling(
            entry.children,
            item,
            targetId,
            position,
        );
        if (children !== entry.children) {
            changed = true;
            return { ...entry, children };
        }
        return entry;
    });
    return changed ? next : items;
}

export function moveTreeItem(
    items: readonly DsTreeItem[],
    itemId: string,
    targetId: string,
    position: DsTreeDropPosition,
): readonly DsTreeItem[] | null {
    if (itemId === targetId) {
        return null;
    }

    const source = findTreeItem(items, itemId);
    const target = findTreeItem(items, targetId);
    if (!source || !target || treeItemContains(source.item, targetId)) {
        return null;
    }

    const removal = removeTreeItem(items, itemId);
    if (!removal) {
        return null;
    }

    const next = insertTreeItem(
        removal.items,
        removal.removed,
        targetId,
        position,
    );
    return next === removal.items ? null : next;
}
