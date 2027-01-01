import { Component, input, output } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsButton } from "@design-system/ui";
import { DsTreeItem } from "../../tree.types";
import { DsTreeViewNode } from "../../utils/tree.utils";
import { DsTreeNode } from "../tree-node/tree-node";
import {
    DsTreeNodeLabels,
    DsTreeNodeSlots,
    DsTreeNodeView,
} from "../tree-node/tree-node.types";

export interface DsTreeRowKeydown {
    readonly event: KeyboardEvent;
    readonly node: DsTreeViewNode;
}

export interface DsTreeRowDrag {
    readonly event: DragEvent;
    readonly node: DsTreeViewNode;
}

export interface DsTreeRowPointerDrag {
    readonly event: PointerEvent;
    readonly node: DsTreeViewNode;
}

@Component({
    selector: "ds-tree-list",
    imports: [DsButton, DsTreeNode],
    templateUrl: "./tree-list.html",
    styleUrl: "./tree-list.scss",
})
export class DsTreeList {
    readonly treeId = input.required<string>();
    readonly rows = input.required<readonly DsTreeNodeView[]>();
    readonly size = input<DsSize | undefined>(undefined);
    readonly slots = input.required<DsTreeNodeSlots>();
    readonly labels = input.required<DsTreeNodeLabels>();
    readonly ariaLabel = input.required<string>();
    readonly emptyText = input.required<string>();
    readonly addItemLabel = input.required<string>();
    readonly showAddRootButton = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly maxHeight = input<string | undefined>(undefined);

    readonly select = output<DsTreeViewNode>();
    readonly rowFocus = output<string>();
    readonly rowKeydown = output<DsTreeRowKeydown>();
    readonly toggleExpanded = output<DsTreeViewNode>();
    readonly addChild = output<string>();
    readonly startEdit = output<DsTreeItem>();
    readonly deleteNode = output<string>();
    readonly renameValue = output<string>();
    readonly commitEdit = output<void>();
    readonly cancelEdit = output<Event>();
    readonly dragStart = output<DsTreeRowDrag>();
    readonly dragOver = output<DsTreeRowDrag>();
    readonly dragLeave = output<DsTreeRowDrag>();
    readonly drop = output<DsTreeRowDrag>();
    readonly dragEnd = output<void>();
    readonly pointerDragStart = output<DsTreeRowPointerDrag>();
    readonly pointerDragMove = output<PointerEvent>();
    readonly pointerDragEnd = output<PointerEvent>();
    readonly addRoot = output<void>();
}
