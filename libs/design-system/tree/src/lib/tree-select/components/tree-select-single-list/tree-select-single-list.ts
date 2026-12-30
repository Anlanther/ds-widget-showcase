import { Component, input, output } from "@angular/core";
import { DsIcon } from "@design-system/ui";
import type { DsTreeNode } from "../../../checkbox-tree/checkbox-tree.types";
import type { DsHierarchyViewNode } from "../../../core/hierarchy-core";

@Component({
    selector: "ds-tree-select-single-list",
    imports: [DsIcon],
    templateUrl: "./tree-select-single-list.html",
    styleUrl: "./tree-select-single-list.scss",
})
export class DsTreeSelectSingleList {
    readonly rows =
        input.required<readonly DsHierarchyViewNode<DsTreeNode>[]>();
    readonly selectedIds = input<readonly string[]>([]);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly ariaLabel = input<string>("Options");
    readonly maxHeight = input<string>("30vh");

    readonly expandedToggle = output<string>();
    readonly nodeSelected = output<DsTreeNode>();

    protected isSelected(nodeId: string): boolean {
        return this.selectedIds().includes(nodeId);
    }

    protected onExpandedToggle(nodeId: string): void {
        this.expandedToggle.emit(nodeId);
    }

    protected onNodeSelect(node: DsTreeNode): void {
        this.nodeSelected.emit(node);
    }
}
