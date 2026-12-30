export interface DsHierarchyNode<T = unknown> {
    readonly id: string;
    readonly data: T;
    readonly children?: readonly DsHierarchyNode<T>[];
    readonly disabled?: boolean;
}

export interface DsHierarchyViewNode<T = unknown> {
    readonly node: DsHierarchyNode<T>;
    readonly id: string;
    readonly parentId: string | null;
    readonly level: number;
    readonly index: number;
    readonly setSize: number;
    readonly hasChildren: boolean;
    readonly isLeaf: boolean;
    readonly isExpanded: boolean;
}

export function indexHierarchyNodes<T>(
    nodes: readonly DsHierarchyNode<T>[],
): ReadonlyMap<string, DsHierarchyNode<T>> {
    const index = new Map<string, DsHierarchyNode<T>>();

    const visit = (list: readonly DsHierarchyNode<T>[]): void => {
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

export function collectHierarchyIds<T>(
    nodes: readonly DsHierarchyNode<T>[],
): ReadonlySet<string> {
    const ids = new Set<string>();

    const visit = (list: readonly DsHierarchyNode<T>[]): void => {
        for (const node of list) {
            ids.add(node.id);
            if (node.children?.length) {
                visit(node.children);
            }
        }
    };

    visit(nodes);
    return ids;
}

export function buildHierarchyView<T>(
    nodes: readonly DsHierarchyNode<T>[],
    expandedIds: ReadonlySet<string>,
): readonly DsHierarchyViewNode<T>[] {
    const visible: DsHierarchyViewNode<T>[] = [];

    const visit = (
        siblings: readonly DsHierarchyNode<T>[],
        parentId: string | null,
        level: number,
    ): void => {
        siblings.forEach((node, index) => {
            const hasChildren = Boolean(node.children?.length);
            const isExpanded = hasChildren && expandedIds.has(node.id);
            visible.push({
                node,
                id: node.id,
                parentId,
                level,
                index,
                setSize: siblings.length,
                hasChildren,
                isLeaf: !hasChildren,
                isExpanded,
            });

            if (isExpanded && node.children) {
                visit(node.children, node.id, level + 1);
            }
        });
    };

    visit(nodes, null, 0);
    return visible;
}

export function computeHierarchyRollup<T, R>(
    nodes: readonly DsHierarchyNode<T>[],
    resolve: (node: DsHierarchyNode<T>, childValues: readonly R[]) => R,
): ReadonlyMap<string, R> {
    const values = new Map<string, R>();

    const visit = (node: DsHierarchyNode<T>): R => {
        const childValues = (node.children ?? []).map((child) => visit(child));
        const value = resolve(node, childValues);
        values.set(node.id, value);
        return value;
    };

    nodes.forEach(visit);
    return values;
}

export type DsHierarchyKeydownAction<T = unknown> =
    | {
          readonly type: "focus";
          readonly node: DsHierarchyViewNode<T>;
      }
    | {
          readonly type: "expand";
          readonly nodeId: string;
          readonly expanded: boolean;
          readonly focusFirstChild: boolean;
      }
    | {
          readonly type: "toggle";
          readonly node: DsHierarchyViewNode<T>;
      }
    | {
          readonly type: "typeahead";
          readonly character: string;
      };

const HIERARCHY_NAVIGATION_KEYS: ReadonlySet<string> = new Set([
    "ArrowDown",
    "ArrowUp",
    "Home",
    "End",
    "ArrowRight",
    "ArrowLeft",
    " ",
    "Enter",
]);

export function isHierarchyNavigationKey(key: string): boolean {
    return HIERARCHY_NAVIGATION_KEYS.has(key);
}

export function resolveHierarchyKeydown<T>(
    key: string,
    node: DsHierarchyViewNode<T>,
    visible: readonly DsHierarchyViewNode<T>[],
    index: number,
    allowTypeahead: boolean,
): DsHierarchyKeydownAction<T> | null {
    switch (key) {
        case "ArrowDown":
            return index >= 0 && index < visible.length - 1
                ? { type: "focus", node: visible[index + 1] }
                : null;
        case "ArrowUp":
            return index > 0
                ? { type: "focus", node: visible[index - 1] }
                : null;
        case "Home":
            return visible.length > 0
                ? { type: "focus", node: visible[0] }
                : null;
        case "End":
            return visible.length > 0
                ? { type: "focus", node: visible[visible.length - 1] }
                : null;
        case "ArrowRight": {
            if (node.isLeaf) {
                return null;
            }
            if (!node.isExpanded) {
                return {
                    type: "expand",
                    nodeId: node.id,
                    expanded: true,
                    focusFirstChild: true,
                };
            }
            const next = visible[index + 1];
            return next && next.parentId === node.id
                ? { type: "focus", node: next }
                : null;
        }
        case "ArrowLeft": {
            if (!node.isLeaf && node.isExpanded) {
                return {
                    type: "expand",
                    nodeId: node.id,
                    expanded: false,
                    focusFirstChild: false,
                };
            }
            if (!node.parentId) {
                return null;
            }
            const parent = visible.find((item) => item.id === node.parentId);
            return parent ? { type: "focus", node: parent } : null;
        }
        case " ":
            return { type: "toggle", node };
        case "Enter":
            return node.isLeaf
                ? { type: "toggle", node }
                : {
                      type: "expand",
                      nodeId: node.id,
                      expanded: !node.isExpanded,
                      focusFirstChild: false,
                  };
        default:
            return allowTypeahead
                ? { type: "typeahead", character: key }
                : null;
    }
}

export function findFirstHierarchyChild<T>(
    visible: readonly DsHierarchyViewNode<T>[],
    nodeId: string,
    currentIndex: number,
): DsHierarchyViewNode<T> | null {
    for (
        let index = Math.max(currentIndex + 1, 0);
        index < visible.length;
        index++
    ) {
        const candidate = visible[index];
        if (candidate.parentId === nodeId) {
            return candidate;
        }
    }
    return null;
}

export function findHierarchyTypeaheadMatch<T>(
    visible: readonly DsHierarchyViewNode<T>[],
    currentIndex: number,
    buffer: string,
    getLabel: (node: DsHierarchyNode<T>) => string,
): DsHierarchyViewNode<T> | null {
    if (visible.length === 0 || buffer.length === 0) {
        return null;
    }
    const start = currentIndex >= 0 ? currentIndex + 1 : 0;
    const ordered = [...visible.slice(start), ...visible.slice(0, start)];
    return (
        ordered.find((item) =>
            getLabel(item.node).toLowerCase().startsWith(buffer),
        ) ?? null
    );
}
