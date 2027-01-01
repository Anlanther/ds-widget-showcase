import { Component, computed, input, output } from "@angular/core";
import { DsIcon } from "@design-system/ui";
import type { DsCheckboxTreeNodeView } from "../../utils/checkbox-tree.utils";

@Component({
    selector: "ds-checkbox-tree-node",
    imports: [DsIcon],
    templateUrl: "./checkbox-tree-node.html",
    styleUrl: "./checkbox-tree-node.scss",
})
export class DsCheckboxTreeNode {
    readonly node = input.required<DsCheckboxTreeNodeView>();
    readonly showCounts = input<boolean>(true);
    readonly treeDisabled = input<boolean>(false);

    readonly expandedToggle = output<void>();
    readonly selectedToggle = output<void>();

    protected readonly selectionDisabled = computed(
        () => this.treeDisabled() || this.node().isDisabled,
    );

    protected onExpandClick(event: MouseEvent): void {
        event.stopPropagation();
        this.expandedToggle.emit();
    }

    protected onSelectClick(event: MouseEvent): void {
        event.stopPropagation();
        this.selectedToggle.emit();
    }
}
