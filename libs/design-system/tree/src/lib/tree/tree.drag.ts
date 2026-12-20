import { signal } from "@angular/core";
import { DsTreeDropPosition, DsTreeItem } from "./tree.types";
import {
    DsTreeViewNode,
    findTreeItem,
    isTreeInteractiveTarget,
    treeItemContains,
} from "./tree.utils";

interface DsTreeDropTarget {
    readonly id: string;
    readonly position: DsTreeDropPosition;
}

export interface DsTreeDragOptions {
    readonly nodes: () => readonly DsTreeItem[];
    readonly dropInside: () => boolean;
    readonly isDisabled: () => boolean;
    readonly isReadonly: () => boolean;
    readonly canDrag: (node: DsTreeViewNode) => boolean;
    readonly onDragStart: (nodeId: string) => void;
    readonly onMove: (
        itemId: string,
        targetId: string,
        position: DsTreeDropPosition,
    ) => boolean;
}

export class DsTreeDragController {
    private readonly draggingIdState = signal<string | null>(null);
    private readonly dropTargetState = signal<DsTreeDropTarget | null>(null);

    constructor(private readonly options: DsTreeDragOptions) {}

    isDragging(nodeId: string): boolean {
        return this.draggingIdState() === nodeId;
    }

    dropPosition(nodeId: string): DsTreeDropPosition | null {
        const target = this.dropTargetState();
        return target?.id === nodeId ? target.position : null;
    }

    start(event: DragEvent, node: DsTreeViewNode): void {
        if (!this.options.canDrag(node) || isTreeInteractiveTarget(event)) {
            event.preventDefault();
            return;
        }
        this.draggingIdState.set(node.id);
        this.options.onDragStart(node.id);
        const transfer = event.dataTransfer;
        if (transfer) {
            transfer.effectAllowed = "move";
            transfer.setData("text/plain", node.id);
        }
    }

    over(event: DragEvent, node: DsTreeViewNode): void {
        const draggingId = this.draggingIdState();
        if (!draggingId || draggingId === node.id || !this.canDropOn(node)) {
            return;
        }
        event.preventDefault();
        if (event.dataTransfer) {
            event.dataTransfer.dropEffect = "move";
        }
        const position = this.resolveDropPosition(event);
        const current = this.dropTargetState();
        if (current?.id === node.id && current.position === position) {
            return;
        }
        this.dropTargetState.set({ id: node.id, position });
    }

    leave(event: DragEvent, node: DsTreeViewNode): void {
        const current = this.dropTargetState();
        if (!current || current.id !== node.id) {
            return;
        }
        const related = event.relatedTarget;
        const element = event.currentTarget;
        if (
            related instanceof Node &&
            element instanceof Node &&
            element.contains(related)
        ) {
            return;
        }
        this.dropTargetState.set(null);
    }

    drop(event: DragEvent, node: DsTreeViewNode): void {
        event.preventDefault();
        const draggingId = this.draggingIdState();
        const target = this.dropTargetState();
        this.clear();
        if (!draggingId || !target || target.id !== node.id) {
            return;
        }
        this.options.onMove(draggingId, node.id, target.position);
    }

    end(): void {
        this.clear();
    }

    private clear(): void {
        this.draggingIdState.set(null);
        this.dropTargetState.set(null);
    }

    private canDropOn(node: DsTreeViewNode): boolean {
        const draggingId = this.draggingIdState();
        if (
            !draggingId ||
            this.options.isDisabled() ||
            this.options.isReadonly() ||
            node.item.disabled
        ) {
            return false;
        }
        const dragged = findTreeItem(this.options.nodes(), draggingId);
        if (!dragged) {
            return false;
        }
        return !treeItemContains(dragged.item, node.id);
    }

    private resolveDropPosition(event: DragEvent): DsTreeDropPosition {
        const element = event.currentTarget;
        if (!(element instanceof HTMLElement)) {
            return this.options.dropInside() ? "inside" : "after";
        }
        const rect = element.getBoundingClientRect();
        if (rect.height <= 0) {
            return this.options.dropInside() ? "inside" : "after";
        }
        const ratio = (event.clientY - rect.top) / rect.height;
        if (!this.options.dropInside()) {
            return ratio < 0.5 ? "before" : "after";
        }
        if (ratio < 0.25) {
            return "before";
        }
        if (ratio > 0.75) {
            return "after";
        }
        return "inside";
    }
}
