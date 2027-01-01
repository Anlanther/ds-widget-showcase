import { DsTreeNode } from "../../checkbox-tree/checkbox-tree.types";
import {
    CheckboxTreeModel,
    DsCheckboxTreeNodeView,
    buildVisibleCheckboxTree,
    filterCheckboxTree,
} from "../../checkbox-tree/utils/checkbox-tree.utils";
import {
    DsHierarchyNode,
    DsHierarchyViewNode,
    buildHierarchyView,
} from "../../core/hierarchy-core";
import type { DsTreeSelectValue } from "../tree-select.types";

export function nodeIndex(
    nodes: readonly DsTreeNode[],
): Map<string, DsTreeNode> {
    const index = new Map<string, DsTreeNode>();
    const visit = (list: readonly DsTreeNode[]): void => {
        for (const node of list) {
            index.set(node.id, node);
            if (node.children?.length) {
                visit(node.children);
            }
        }
    };
    visit(nodes);
    return index;
}

export function filterTree(
    nodes: readonly DsTreeNode[],
    term: string,
): readonly DsTreeNode[] {
    if (!term) {
        return nodes;
    }
    const filtered: DsTreeNode[] = [];
    for (const node of nodes) {
        if (node.name.toLowerCase().includes(term)) {
            filtered.push(node);
            continue;
        }
        const children = filterTree(node.children ?? [], term);
        if (children.length > 0) {
            filtered.push({ ...node, children });
        }
    }
    return filtered;
}

export function collectBranchIds(nodes: readonly DsTreeNode[]): string[] {
    const ids: string[] = [];
    const visit = (list: readonly DsTreeNode[]): void => {
        for (const node of list) {
            if (node.children?.length) {
                ids.push(node.id);
                visit(node.children);
            }
        }
    };
    visit(nodes);
    return ids;
}

function toHierarchyNodes(
    nodes: readonly DsTreeNode[],
): readonly DsHierarchyNode<DsTreeNode>[] {
    return nodes.map((node) => ({
        id: node.id,
        data: node,
        disabled: node.disabled,
        children: node.children?.length
            ? toHierarchyNodes(node.children)
            : undefined,
    }));
}

export function normalizeSelectedIds(
    value: DsTreeSelectValue,
    multiple: boolean,
): readonly string[] {
    if (multiple) {
        if (Array.isArray(value)) {
            return value.filter(
                (item): item is string => typeof item === "string",
            );
        }
        return typeof value === "string" ? [value] : [];
    }
    if (typeof value === "string") {
        return [value];
    }
    if (Array.isArray(value)) {
        return typeof value[0] === "string" ? [value[0]] : [];
    }
    return [];
}

export function normalizeWriteValue(
    value: unknown,
    multiple: boolean,
): DsTreeSelectValue {
    if (multiple) {
        if (Array.isArray(value)) {
            return value.filter(
                (item): item is string => typeof item === "string",
            );
        }
        return typeof value === "string" ? [value] : [];
    }
    if (typeof value === "string") {
        return value;
    }
    if (Array.isArray(value) && typeof value[0] === "string") {
        return value[0];
    }
    return null;
}

export function treeSelectSingleRows(
    nodes: readonly DsTreeNode[],
    term: string,
    expanded: ReadonlySet<string>,
): readonly DsHierarchyViewNode<DsTreeNode>[] {
    const filtered = filterTree(nodes, term);
    const effectiveExpanded = term
        ? new Set(collectBranchIds(filtered))
        : expanded;
    return buildHierarchyView(toHierarchyNodes(filtered), effectiveExpanded);
}

export function treeSelectMultiRows(
    nodes: readonly DsTreeNode[],
    model: CheckboxTreeModel,
    term: string,
    expanded: ReadonlySet<string>,
): readonly DsCheckboxTreeNodeView[] {
    const roots = filterCheckboxTree(model.roots, term);
    const effectiveExpanded = term
        ? new Set(collectBranchIds(filterTree(nodes, term)))
        : expanded;
    return buildVisibleCheckboxTree(
        roots,
        effectiveExpanded,
        term.length > 0,
        new Set(),
    );
}
