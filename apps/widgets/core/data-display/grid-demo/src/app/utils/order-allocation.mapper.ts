import type { OrderAllocationTargetNode } from "@core-demo-service/core-demo-service";
import type { DsTreeItem } from "@design-system/tree";

function mapNode(node: OrderAllocationTargetNode): DsTreeItem {
    return {
        id: node.id,
        label: node.label,
        ...(node.children?.length
            ? { children: node.children.map(mapNode) }
            : {}),
    };
}

export function mapAllocationTargets(
    nodes: readonly OrderAllocationTargetNode[],
): readonly DsTreeItem[] {
    return nodes.map(mapNode);
}

export function findFirstLeafId(nodes: readonly DsTreeItem[]): string | null {
    for (const node of nodes) {
        if (!node.children || node.children.length === 0) {
            return node.id;
        }
        const childLeaf = findFirstLeafId(node.children);
        if (childLeaf) {
            return childLeaf;
        }
    }
    return null;
}

export function collectTargetIds(
    nodes: readonly DsTreeItem[],
): readonly string[] {
    const ids: string[] = [];
    const visit = (items: readonly DsTreeItem[]): void => {
        for (const item of items) {
            ids.push(item.id);
            if (item.children) {
                visit(item.children);
            }
        }
    };
    visit(nodes);
    return ids;
}

export function isLeafTarget(
    nodes: readonly DsTreeItem[],
    id: string,
): boolean {
    const find = (items: readonly DsTreeItem[]): DsTreeItem | undefined => {
        for (const item of items) {
            if (item.id === id) {
                return item;
            }
            if (item.children) {
                const found = find(item.children);
                if (found) {
                    return found;
                }
            }
        }
        return undefined;
    };
    const target = find(nodes);
    return Boolean(
        target && (!target.children || target.children.length === 0),
    );
}
