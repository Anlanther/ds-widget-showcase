import { DsCheckboxTreeNodeView } from "./checkbox-tree.utils";

export type CheckboxTreeKeydownAction =
    | { readonly type: "focus"; readonly node: DsCheckboxTreeNodeView }
    | {
          readonly type: "expand";
          readonly nodeId: string;
          readonly expanded: boolean;
          readonly focusFirstChild: boolean;
      }
    | { readonly type: "toggle"; readonly node: DsCheckboxTreeNodeView }
    | { readonly type: "typeahead"; readonly character: string };

const CHECKBOX_TREE_NAVIGATION_KEYS: ReadonlySet<string> = new Set([
    "ArrowDown",
    "ArrowUp",
    "Home",
    "End",
    "ArrowRight",
    "ArrowLeft",
    " ",
    "Enter",
]);

export function isCheckboxTreeNavigationKey(key: string): boolean {
    return CHECKBOX_TREE_NAVIGATION_KEYS.has(key);
}

export function resolveCheckboxTreeKeydown(
    key: string,
    node: DsCheckboxTreeNodeView,
    visible: readonly DsCheckboxTreeNodeView[],
    index: number,
    allowTypeahead: boolean,
): CheckboxTreeKeydownAction | null {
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

export function findFirstCheckboxTreeChild(
    visible: readonly DsCheckboxTreeNodeView[],
    nodeId: string,
    currentIndex: number,
): DsCheckboxTreeNodeView | null {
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

export function findCheckboxTreeTypeaheadMatch(
    visible: readonly DsCheckboxTreeNodeView[],
    currentIndex: number,
    buffer: string,
): DsCheckboxTreeNodeView | null {
    if (visible.length === 0 || buffer.length === 0) {
        return null;
    }
    const start = currentIndex >= 0 ? currentIndex + 1 : 0;
    const ordered = [...visible.slice(start), ...visible.slice(0, start)];
    return (
        ordered.find((item) => item.name.toLowerCase().startsWith(buffer)) ??
        null
    );
}
