import { Signal, computed } from "@angular/core";
import { DsTreeNodeView } from "./components/tree-node/tree-node.types";
import { DsTreeDropPosition, DsTreeItem } from "./tree.types";
import { DsTreeViewNode, buildTreeView } from "./utils/tree.utils";

export interface DsTreeViewOptions {
    readonly nodes: () => readonly DsTreeItem[];
    readonly expandedIds: () => readonly string[];
    readonly selectedId: () => string | null;
    readonly focusedId: () => string | null;
    readonly editingId: () => string | null;
    readonly draftLabel: () => string;
    readonly disabled: () => boolean;
    readonly readonly: () => boolean;
    readonly draggable: () => boolean;
    readonly creatable: () => boolean;
    readonly editable: () => boolean;
    readonly deletable: () => boolean;
    readonly showStartItems: () => boolean;
    readonly showEndItems: () => boolean;
    readonly showAddRoot: () => boolean;
    readonly hasStartSlot: () => boolean;
    readonly hasEndSlot: () => boolean;
    readonly isDragging: (nodeId: string) => boolean;
    readonly dropPosition: (nodeId: string) => DsTreeDropPosition | null;
}

export class DsTreeViewController {
    readonly expandedSet: Signal<ReadonlySet<string>> = computed(
        () => new Set(this.options.expandedIds()),
    );

    readonly visibleNodes: Signal<readonly DsTreeViewNode[]> = computed(() =>
        buildTreeView(this.options.nodes(), this.expandedSet()),
    );

    readonly activeId: Signal<string | null> = computed(() => {
        const visible = this.visibleNodes();
        const focused = this.options.focusedId();
        if (focused && visible.some((node) => node.id === focused)) {
            return focused;
        }
        const selected = this.options.selectedId();
        if (selected && visible.some((node) => node.id === selected)) {
            return selected;
        }
        return visible[0]?.id ?? null;
    });

    readonly rows: Signal<readonly DsTreeNodeView[]> = computed(() =>
        this.visibleNodes().map((node) => this.buildRow(node)),
    );

    constructor(private readonly options: DsTreeViewOptions) {}

    canDrag(node: DsTreeViewNode): boolean {
        return (
            this.options.draggable() &&
            !this.options.disabled() &&
            !this.options.readonly() &&
            !node.item.disabled &&
            node.item.draggable !== false &&
            this.options.editingId() !== node.id
        );
    }

    canAddChild(node: DsTreeViewNode): boolean {
        return (
            this.options.creatable() &&
            !this.options.disabled() &&
            !this.options.readonly() &&
            !node.item.disabled &&
            node.item.canAddChild !== false
        );
    }

    canEdit(node: DsTreeViewNode): boolean {
        return (
            this.options.editable() &&
            !this.options.disabled() &&
            !this.options.readonly() &&
            !node.item.disabled &&
            node.item.canEdit !== false
        );
    }

    canDelete(node: DsTreeViewNode): boolean {
        return (
            this.options.deletable() &&
            !this.options.disabled() &&
            !this.options.readonly() &&
            !node.item.disabled &&
            node.item.canDelete !== false
        );
    }

    showAddRootButton(): boolean {
        return (
            this.options.creatable() &&
            this.options.showAddRoot() &&
            !this.options.disabled() &&
            !this.options.readonly()
        );
    }

    findVisibleNode(nodeId: string): DsTreeViewNode | undefined {
        return this.visibleNodes().find((node) => node.id === nodeId);
    }

    private buildRow(node: DsTreeViewNode): DsTreeNodeView {
        return {
            node,
            selected: this.options.selectedId() === node.id,
            disabled: this.options.disabled() || Boolean(node.item.disabled),
            tabIndex:
                !this.options.disabled() && this.activeId() === node.id
                    ? 0
                    : -1,
            canDrag: this.canDrag(node),
            canAddChild: this.canAddChild(node),
            canEdit: this.canEdit(node),
            canDelete: this.canDelete(node),
            showStart: this.showStart(node),
            showEnd: this.showEnd(node),
            editing: this.options.editingId() === node.id,
            draftLabel: this.options.draftLabel(),
            dragging: this.options.isDragging(node.id),
            dropPosition: this.options.dropPosition(node.id),
        };
    }

    private showStart(node: DsTreeViewNode): boolean {
        return (
            this.options.hasStartSlot() &&
            this.options.showStartItems() &&
            node.item.showStartItems !== false
        );
    }

    private showEnd(node: DsTreeViewNode): boolean {
        return (
            this.options.hasEndSlot() &&
            this.options.showEndItems() &&
            node.item.showEndItems !== false
        );
    }
}
