import { Component, input, output } from "@angular/core";
import { DsIcon } from "@design-system/ui";
import type { DsCheckboxTreeNodeView } from "../../../checkbox-tree/utils/checkbox-tree.utils";

@Component({
    selector: "ds-tree-select-multi-list",
    imports: [DsIcon],
    templateUrl: "./tree-select-multi-list.html",
    styleUrl: "./tree-select-multi-list.scss",
})
export class DsTreeSelectMultiList {
    readonly rows = input.required<readonly DsCheckboxTreeNodeView[]>();
    readonly showCounts = input<boolean>(true);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly ariaLabel = input<string>("Options");
    readonly maxHeight = input<string>("30vh");

    readonly expandedToggle = output<string>();
    readonly nodeToggled = output<string>();

    protected onExpandedToggle(nodeId: string): void {
        this.expandedToggle.emit(nodeId);
    }

    protected onNodeToggle(nodeId: string): void {
        this.nodeToggled.emit(nodeId);
    }
}
