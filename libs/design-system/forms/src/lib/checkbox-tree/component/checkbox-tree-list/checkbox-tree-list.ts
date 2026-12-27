import { Component, input, output } from "@angular/core";
import type { DsCheckboxTreeNodeView } from "../../checkbox-tree.utils";
import { DsCheckboxTreeNode } from "../checkbox-tree-node/checkbox-tree-node";

export interface DsCheckboxTreeNodeFocus {
    readonly nodeId: string;
    readonly event: FocusEvent;
}

export interface DsCheckboxTreeNodeKeydown {
    readonly node: DsCheckboxTreeNodeView;
    readonly event: KeyboardEvent;
}

@Component({
    selector: "ds-checkbox-tree-list",
    imports: [DsCheckboxTreeNode],
    templateUrl: "./checkbox-tree-list.html",
    styleUrl: "./checkbox-tree-list.scss",
})
export class DsCheckboxTreeList {
    readonly nodes = input.required<readonly DsCheckboxTreeNodeView[]>();
    readonly nodeElementId = input.required<(nodeId: string) => string>();
    readonly activeNodeId = input<string | null>(null);
    readonly emptyMessage = input.required<string>();
    readonly maxHeight = input<string | undefined>(undefined);
    readonly treeDisabled = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly showCounts = input<boolean>(true);
    readonly treeAriaLabel = input<string | null>(null);
    readonly treeLabelledBy = input<string | null>(null);
    readonly treeDescribedBy = input<string | null>(null);

    readonly nodeFocused = output<DsCheckboxTreeNodeFocus>();
    readonly nodeKeydown = output<DsCheckboxTreeNodeKeydown>();
    readonly nodeExpandedToggle = output<DsCheckboxTreeNodeView>();
    readonly nodeSelectedToggle = output<DsCheckboxTreeNodeView>();

    protected tabIndex(node: DsCheckboxTreeNodeView): number {
        return !this.treeDisabled() && this.activeNodeId() === node.id
            ? 0
            : -1;
    }

    protected onNodeFocus(
        event: FocusEvent,
        node: DsCheckboxTreeNodeView,
    ): void {
        this.nodeFocused.emit({ nodeId: node.id, event });
    }

    protected onNodeKeydown(
        event: KeyboardEvent,
        node: DsCheckboxTreeNodeView,
    ): void {
        this.nodeKeydown.emit({ node, event });
    }

    protected onExpandedToggle(node: DsCheckboxTreeNodeView): void {
        this.nodeExpandedToggle.emit(node);
    }

    protected onSelectedToggle(node: DsCheckboxTreeNodeView): void {
        this.nodeSelectedToggle.emit(node);
    }
}
