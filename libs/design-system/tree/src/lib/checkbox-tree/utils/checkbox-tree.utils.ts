import {
    DsCheckboxTreeSelectedItem,
    DsCheckboxTreeSelection,
    DsTreeNode,
} from "../checkbox-tree.types";

export interface DsCheckboxTreeNodeView {
    readonly id: string;
    readonly name: string;
    readonly level: number;
    readonly rootId: string;
    readonly rootName: string;
    readonly parentId: string | null;
    readonly position: number;
    readonly setSize: number;
    readonly isLeaf: boolean;
    readonly isDisabled: boolean;
    readonly isExpanded: boolean;
    readonly isChecked: boolean;
    readonly isIndeterminate: boolean;
    readonly selectedCount: number;
    readonly totalCount: number;
}

interface CheckboxTreeModelNode {
    readonly id: string;
    readonly name: string;
    readonly level: number;
    readonly rootId: string;
    readonly rootName: string;
    readonly parentId: string | null;
    readonly isLeaf: boolean;
    readonly isDisabled: boolean;
    readonly isChecked: boolean;
    readonly isIndeterminate: boolean;
    readonly selectedCount: number;
    readonly totalCount: number;
    readonly leafIds: readonly string[];
    readonly children: readonly CheckboxTreeModelNode[];
}

export interface CheckboxTreeModel {
    readonly roots: readonly CheckboxTreeModelNode[];
    readonly leafIds: readonly string[];
    readonly leafById: ReadonlyMap<string, DsCheckboxTreeSelectedItem>;
    readonly nodeById: ReadonlyMap<string, CheckboxTreeModelNode>;
}

export interface CheckboxTreeSelectionState {
    readonly selectedIds: readonly string[];
    readonly selectedItems: readonly DsCheckboxTreeSelectedItem[];
    readonly selection: DsCheckboxTreeSelection;
}

export function buildCheckboxTreeModel(
    nodes: readonly DsTreeNode[],
    selectedIds: ReadonlySet<string>,
): CheckboxTreeModel {
    const leafIds: string[] = [];
    const leafById = new Map<string, DsCheckboxTreeSelectedItem>();
    const nodeById = new Map<string, CheckboxTreeModelNode>();

    const buildNode = (
        node: DsTreeNode,
        level: number,
        parentId: string | null,
        rootId: string | null,
        rootName: string | null,
        inheritedDisabled: boolean,
    ): CheckboxTreeModelNode => {
        const disabledByTree = inheritedDisabled || Boolean(node.disabled);
        const effectiveRootId = rootId ?? node.id;
        const effectiveRootName = rootName ?? node.name;
        const children = (node.children ?? []).map((child) =>
            buildNode(
                child,
                level + 1,
                node.id,
                effectiveRootId,
                effectiveRootName,
                disabledByTree,
            ),
        );
        const isLeaf = children.length === 0;

        let nodeLeafIds: readonly string[] = [];
        let selectedCount: number;
        let totalCount: number;

        if (isLeaf) {
            if (!disabledByTree) {
                nodeLeafIds = [node.id];
                if (!leafById.has(node.id)) {
                    leafById.set(node.id, {
                        id: node.id,
                        name: node.name,
                        rootId: effectiveRootId,
                        rootName: effectiveRootName,
                    });
                    leafIds.push(node.id);
                }
            }
            totalCount = nodeLeafIds.length;
            selectedCount = totalCount > 0 && selectedIds.has(node.id) ? 1 : 0;
        } else {
            nodeLeafIds = children.flatMap((child) => child.leafIds);
            totalCount = children.reduce(
                (sum, child) => sum + child.totalCount,
                0,
            );
            selectedCount = children.reduce(
                (sum, child) => sum + child.selectedCount,
                0,
            );
        }

        const isDisabled = disabledByTree || totalCount === 0;
        const isChecked =
            !isDisabled && totalCount > 0 && selectedCount === totalCount;
        const isIndeterminate =
            !isDisabled && selectedCount > 0 && selectedCount < totalCount;

        const modelNode: CheckboxTreeModelNode = {
            id: node.id,
            name: node.name,
            level,
            rootId: effectiveRootId,
            rootName: effectiveRootName,
            parentId,
            isLeaf,
            isDisabled,
            isChecked,
            isIndeterminate,
            selectedCount,
            totalCount,
            leafIds: nodeLeafIds,
            children,
        };
        nodeById.set(node.id, modelNode);
        return modelNode;
    };

    const roots = nodes.map((node) =>
        buildNode(node, 0, null, null, null, false),
    );

    return { roots, leafIds, leafById, nodeById };
}

export function createCheckboxTreeSelection(
    model: CheckboxTreeModel,
    selectedIds: readonly string[],
): CheckboxTreeSelectionState {
    const wanted = new Set(selectedIds);
    const normalized: string[] = [];
    const selectedItems: DsCheckboxTreeSelectedItem[] = [];
    const grouped: Record<string, DsCheckboxTreeSelectedItem[]> = {};

    for (const id of model.leafIds) {
        if (!wanted.has(id)) {
            continue;
        }
        const item = model.leafById.get(id);
        if (!item) {
            continue;
        }
        normalized.push(id);
        selectedItems.push(item);
        let bucket = grouped[item.rootId];
        if (!bucket) {
            bucket = [];
            grouped[item.rootId] = bucket;
        }
        bucket.push(item);
    }

    return { selectedIds: normalized, selectedItems, selection: grouped };
}

export function toggleCheckboxTreeNode(
    model: CheckboxTreeModel,
    selectedIds: readonly string[],
    nodeId: string,
): readonly string[] {
    const node = model.nodeById.get(nodeId);
    if (!node || node.isDisabled || node.leafIds.length === 0) {
        return selectedIds;
    }

    const normalized = createCheckboxTreeSelection(
        model,
        selectedIds,
    ).selectedIds;
    const selected = new Set(normalized);
    const allSelected = node.leafIds.every((id) => selected.has(id));

    for (const id of node.leafIds) {
        if (allSelected) {
            selected.delete(id);
        } else {
            selected.add(id);
        }
    }

    return model.leafIds.filter((id) => selected.has(id));
}

export function filterCheckboxTree(
    nodes: readonly CheckboxTreeModelNode[],
    query: string,
): readonly CheckboxTreeModelNode[] {
    if (!query) {
        return nodes;
    }

    const filtered: CheckboxTreeModelNode[] = [];
    for (const node of nodes) {
        if (node.name.toLowerCase().includes(query)) {
            filtered.push(node);
            continue;
        }
        const children = filterCheckboxTree(node.children, query);
        if (children.length > 0) {
            filtered.push({ ...node, children });
        }
    }

    return filtered;
}

export function buildVisibleCheckboxTree(
    roots: readonly CheckboxTreeModelNode[],
    expandedIds: ReadonlySet<string>,
    filtering: boolean,
    collapsedDuringFilter: ReadonlySet<string>,
): readonly DsCheckboxTreeNodeView[] {
    const visible: DsCheckboxTreeNodeView[] = [];

    const appendLevel = (nodes: readonly CheckboxTreeModelNode[]): void => {
        const setSize = nodes.length;
        nodes.forEach((node, index) => {
            const hasChildren = node.children.length > 0;
            const isExpanded =
                hasChildren &&
                (filtering
                    ? !collapsedDuringFilter.has(node.id)
                    : expandedIds.has(node.id));

            visible.push({
                id: node.id,
                name: node.name,
                level: node.level,
                rootId: node.rootId,
                rootName: node.rootName,
                parentId: node.parentId,
                position: index + 1,
                setSize,
                isLeaf: node.isLeaf,
                isDisabled: node.isDisabled,
                isExpanded,
                isChecked: node.isChecked,
                isIndeterminate: node.isIndeterminate,
                selectedCount: node.selectedCount,
                totalCount: node.totalCount,
            });

            if (isExpanded && hasChildren) {
                appendLevel(node.children);
            }
        });
    };

    appendLevel(roots);
    return visible;
}
