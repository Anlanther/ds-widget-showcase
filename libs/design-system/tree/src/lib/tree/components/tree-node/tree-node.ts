import { NgTemplateOutlet } from "@angular/common";
import { Component, input, output } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsDragHandle, DsIcon, DsIconButton } from "@design-system/ui";
import { DsInput } from "@design-system/forms";
import { DsTreeSlotContext } from "../../tree.types";
import {
    isTreeInteractiveTarget,
    treeNodeElementId,
    treeRenameElementId,
    treeSlotContext,
} from "../../utils/tree.utils";
import {
    DsTreeNodeLabels,
    DsTreeNodeSlots,
    DsTreeNodeView,
} from "./tree-node.types";

@Component({
    selector: "li[ds-tree-node]",
    imports: [NgTemplateOutlet, DsDragHandle, DsIcon, DsIconButton, DsInput],
    templateUrl: "./tree-node.html",
    styleUrl: "./tree-node.scss",
    host: {
        role: "treeitem",
        "[id]": "nodeElementId()",
        "[attr.aria-level]": "view().node.level + 1",
        "[attr.aria-posinset]": "view().node.index + 1",
        "[attr.aria-setsize]": "view().node.setSize",
        "[attr.aria-expanded]":
            "view().node.isLeaf ? null : view().node.isExpanded",
        "[attr.aria-selected]": "view().selected ? 'true' : 'false'",
        "[attr.aria-disabled]": "view().disabled ? 'true' : null",
        "[attr.tabindex]": "view().tabIndex",
        "[style.--ds-tree-level]": "view().node.level",
        "(focus)": "rowFocus.emit()",
        "(keydown)": "rowKeydown.emit($event)",
    },
})
export class DsTreeNode {
    readonly view = input.required<DsTreeNodeView>();
    readonly treeId = input.required<string>();
    readonly size = input<DsSize | undefined>(undefined);
    readonly slots = input.required<DsTreeNodeSlots>();
    readonly labels = input.required<DsTreeNodeLabels>();

    readonly select = output<void>();
    readonly rowFocus = output<void>();
    readonly rowKeydown = output<KeyboardEvent>();
    readonly toggleExpanded = output<void>();
    readonly addChild = output<void>();
    readonly startEdit = output<void>();
    readonly deleteNode = output<void>();
    readonly renameValue = output<string>();
    readonly commitEdit = output<void>();
    readonly cancelEdit = output<Event>();
    readonly dragStart = output<DragEvent>();
    readonly dragOver = output<DragEvent>();
    readonly dragLeave = output<DragEvent>();
    readonly drop = output<DragEvent>();
    readonly dragEnd = output<void>();
    readonly pointerDragStart = output<PointerEvent>();
    readonly pointerDragMove = output<PointerEvent>();
    readonly pointerDragEnd = output<PointerEvent>();

    protected nodeElementId(): string {
        return treeNodeElementId(this.treeId(), this.view().node.id);
    }

    protected renameElementId(): string {
        return treeRenameElementId(this.treeId(), this.view().node.id);
    }

    protected slotContext(): DsTreeSlotContext {
        return treeSlotContext(this.view().node);
    }

    protected rowClick(event: MouseEvent): void {
        if (this.view().disabled || isTreeInteractiveTarget(event)) {
            return;
        }
        this.select.emit();
    }

    protected toggle(event: MouseEvent): void {
        event.stopPropagation();
        if (this.view().node.isLeaf) {
            return;
        }
        this.toggleExpanded.emit();
    }

    protected hasActions(): boolean {
        const view = this.view();
        return view.canAddChild || view.canEdit || view.canDelete;
    }

    protected addChildAriaLabel(): string {
        return `${this.labels().addChild}: ${this.view().node.item.label}`;
    }

    protected editAriaLabel(): string {
        return `${this.labels().rename}: ${this.view().node.item.label}`;
    }

    protected deleteAriaLabel(): string {
        return `${this.labels().delete}: ${this.view().node.item.label}`;
    }

    protected renameInputAriaLabel(): string {
        return `${this.labels().rename}: ${this.view().node.item.label}`;
    }
}
