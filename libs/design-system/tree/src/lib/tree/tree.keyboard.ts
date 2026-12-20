import { DsTreeDropPosition, DsTreeItem } from "./tree.types";
import {
    DsTreeViewNode,
    findTreeItem,
    isTreeInteractiveTarget,
} from "./tree.utils";

type DsTreeMoveDirection = "up" | "down" | "indent" | "outdent";

export interface DsTreeKeyboardOptions {
    readonly nodes: () => readonly DsTreeItem[];
    readonly visibleNodes: () => readonly DsTreeViewNode[];
    readonly dropInside: () => boolean;
    readonly isDisabled: () => boolean;
    readonly canDrag: (node: DsTreeViewNode) => boolean;
    readonly canAddChild: (node: DsTreeViewNode) => boolean;
    readonly canEdit: (node: DsTreeViewNode) => boolean;
    readonly canDelete: (node: DsTreeViewNode) => boolean;
    readonly focusNode: (nodeId: string) => void;
    readonly focusNodeAfterRender: (nodeId: string) => void;
    readonly selectNode: (node: DsTreeViewNode) => void;
    readonly toggleExpanded: (node: DsTreeViewNode) => void;
    readonly startEditing: (node: DsTreeViewNode) => void;
    readonly addChild: (node: DsTreeViewNode) => void;
    readonly deleteNode: (nodeId: string) => void;
    readonly expandId: (id: string) => void;
    readonly moveNode: (
        itemId: string,
        targetId: string,
        position: DsTreeDropPosition,
    ) => boolean;
}

export class DsTreeKeyboardController {
    private typeaheadBuffer = "";
    private typeaheadTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(private readonly options: DsTreeKeyboardOptions) {}

    destroy(): void {
        this.clearTypeaheadTimer();
    }

    handle(event: KeyboardEvent, node: DsTreeViewNode): void {
        if (
            this.options.isDisabled() ||
            isTreeInteractiveTarget(event)
        ) {
            return;
        }

        const visible = this.options.visibleNodes();
        const index = visible.findIndex((entry) => entry.id === node.id);

        if (event.altKey) {
            const direction = this.altKeyDirection(event.key);
            if (direction) {
                event.preventDefault();
                this.moveRelative(node, direction);
                return;
            }
        }

        switch (event.key) {
            case "ArrowDown": {
                event.preventDefault();
                if (index >= 0 && index < visible.length - 1) {
                    this.options.focusNode(visible[index + 1].id);
                }
                return;
            }
            case "ArrowUp": {
                event.preventDefault();
                if (index > 0) {
                    this.options.focusNode(visible[index - 1].id);
                }
                return;
            }
            case "Home": {
                event.preventDefault();
                if (visible.length > 0) {
                    this.options.focusNode(visible[0].id);
                }
                return;
            }
            case "End": {
                event.preventDefault();
                if (visible.length > 0) {
                    this.options.focusNode(visible[visible.length - 1].id);
                }
                return;
            }
            case "ArrowRight": {
                event.preventDefault();
                this.expandOrEnterChild(node, visible, index);
                return;
            }
            case "ArrowLeft": {
                event.preventDefault();
                this.collapseOrFocusParent(node, visible);
                return;
            }
            case "Enter": {
                event.preventDefault();
                if (!node.item.disabled) {
                    this.options.selectNode(node);
                }
                return;
            }
            case " ": {
                event.preventDefault();
                if (!node.isLeaf) {
                    this.options.toggleExpanded(node);
                } else if (!node.item.disabled) {
                    this.options.selectNode(node);
                }
                return;
            }
            case "F2": {
                event.preventDefault();
                if (this.options.canEdit(node)) {
                    this.options.startEditing(node);
                }
                return;
            }
            case "Delete": {
                event.preventDefault();
                if (this.options.canDelete(node)) {
                    this.options.deleteNode(node.id);
                }
                return;
            }
            case "Insert": {
                event.preventDefault();
                if (this.options.canAddChild(node)) {
                    this.options.addChild(node);
                }
                return;
            }
            default: {
                if (
                    event.key.length === 1 &&
                    !event.ctrlKey &&
                    !event.metaKey &&
                    !event.altKey
                ) {
                    this.typeahead(event.key, visible, index);
                }
            }
        }
    }

    private altKeyDirection(key: string): DsTreeMoveDirection | null {
        switch (key) {
            case "ArrowUp":
                return "up";
            case "ArrowDown":
                return "down";
            case "ArrowRight":
                return "indent";
            case "ArrowLeft":
                return "outdent";
            default:
                return null;
        }
    }

    private expandOrEnterChild(
        node: DsTreeViewNode,
        visible: readonly DsTreeViewNode[],
        index: number,
    ): void {
        if (node.isLeaf) {
            return;
        }
        if (!node.isExpanded) {
            this.options.toggleExpanded(node);
            const updated = this.options.visibleNodes();
            const currentIndex = updated.findIndex(
                (entry) => entry.id === node.id,
            );
            const firstChild =
                currentIndex >= 0 ? updated[currentIndex + 1] : undefined;
            if (firstChild) {
                this.options.focusNodeAfterRender(firstChild.id);
            }
            return;
        }
        const next = visible[index + 1];
        if (next && next.parentId === node.id) {
            this.options.focusNode(next.id);
        }
    }

    private collapseOrFocusParent(
        node: DsTreeViewNode,
        visible: readonly DsTreeViewNode[],
    ): void {
        if (!node.isLeaf && node.isExpanded) {
            this.options.toggleExpanded(node);
            return;
        }
        if (!node.parentId) {
            return;
        }
        const parent = visible.find((entry) => entry.id === node.parentId);
        if (parent) {
            this.options.focusNode(parent.id);
        }
    }

    private moveRelative(
        node: DsTreeViewNode,
        direction: DsTreeMoveDirection,
    ): void {
        if (!this.options.canDrag(node)) {
            return;
        }
        const location = findTreeItem(this.options.nodes(), node.id);
        if (!location) {
            return;
        }
        const { siblings, index, parentId } = location;

        switch (direction) {
            case "up": {
                const previous = siblings[index - 1];
                if (previous) {
                    this.options.moveNode(node.id, previous.id, "before");
                }
                return;
            }
            case "down": {
                const next = siblings[index + 1];
                if (next) {
                    this.options.moveNode(node.id, next.id, "after");
                }
                return;
            }
            case "indent": {
                if (!this.options.dropInside()) {
                    return;
                }
                const previous = siblings[index - 1];
                if (previous) {
                    this.options.expandId(previous.id);
                    this.options.moveNode(node.id, previous.id, "inside");
                }
                return;
            }
            case "outdent": {
                if (parentId) {
                    this.options.moveNode(node.id, parentId, "after");
                }
                return;
            }
        }
    }

    private typeahead(
        character: string,
        visible: readonly DsTreeViewNode[],
        currentIndex: number,
    ): void {
        this.typeaheadBuffer += character.toLowerCase();
        this.clearTypeaheadTimer();
        this.typeaheadTimer = setTimeout(() => {
            this.typeaheadBuffer = "";
            this.typeaheadTimer = null;
        }, 500);

        if (visible.length === 0) {
            return;
        }
        const start = currentIndex >= 0 ? currentIndex + 1 : 0;
        const ordered = [
            ...visible.slice(start),
            ...visible.slice(0, start),
        ];
        const match = ordered.find((entry) =>
            entry.item.label.toLowerCase().startsWith(this.typeaheadBuffer),
        );
        if (match) {
            this.options.focusNode(match.id);
        }
    }

    private clearTypeaheadTimer(): void {
        if (this.typeaheadTimer !== null) {
            clearTimeout(this.typeaheadTimer);
            this.typeaheadTimer = null;
        }
    }
}
