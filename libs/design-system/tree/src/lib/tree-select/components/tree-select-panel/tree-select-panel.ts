import { Component, computed, input, model, output } from "@angular/core";
import { DsInput } from "@design-system/forms";
import { DsSize } from "@design-system/tokens";
import { DsCheckboxTreeSummary } from "../../../checkbox-tree/components/checkbox-tree-summary/checkbox-tree-summary";
import {
    DsCheckboxTreeSelection,
    DsTreeNode,
} from "../../../checkbox-tree/checkbox-tree.types";
import {
    buildCheckboxTreeModel,
    createCheckboxTreeSelection,
    toggleCheckboxTreeNode,
} from "../../../checkbox-tree/checkbox-tree.utils";
import {
    treeSelectMultiRows,
    treeSelectSingleRows,
} from "../../tree-select.utils";
import { DsTreeSelectMultiList } from "../tree-select-multi-list/tree-select-multi-list";
import { DsTreeSelectSingleList } from "../tree-select-single-list/tree-select-single-list";

@Component({
    selector: "ds-tree-select-panel",
    imports: [
        DsInput,
        DsCheckboxTreeSummary,
        DsTreeSelectMultiList,
        DsTreeSelectSingleList,
    ],
    templateUrl: "./tree-select-panel.html",
    styleUrl: "./tree-select-panel.scss",
})
export class DsTreeSelectPanel {
    readonly panelId = input.required<string>();
    readonly searchId = input.required<string>();
    readonly nodes = input<readonly DsTreeNode[]>([]);
    readonly selectedIds = input<readonly string[]>([]);
    readonly query = model<string>("");
    readonly expandedIds = model<readonly string[]>([]);
    readonly multiple = input<boolean>(false);
    readonly showFilter = input<boolean>(true);
    readonly showSummary = input<boolean>(false);
    readonly showCounts = input<boolean>(true);
    readonly filterLabel = input<string>("Filter");
    readonly filterPlaceholder = input<string>("Search nodes");
    readonly emptyText = input<string>("No options");
    readonly noResultsText = input<string>("No matches");
    readonly maxHeight = input<string>("30vh");
    readonly size = input<DsSize | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly singleSelected = output<DsTreeNode>();
    readonly multiChanged = output<readonly string[]>();

    private readonly normalizedQuery = computed(() =>
        this.query().trim().toLowerCase(),
    );
    private readonly expandedSet = computed(() => new Set(this.expandedIds()));
    protected readonly singleRows = computed(() =>
        treeSelectSingleRows(
            this.nodes(),
            this.normalizedQuery(),
            this.expandedSet(),
        ),
    );
    private readonly multiModel = computed(() =>
        buildCheckboxTreeModel(this.nodes(), new Set(this.selectedIds())),
    );
    protected readonly multiSelection = computed<DsCheckboxTreeSelection>(
        () =>
            createCheckboxTreeSelection(this.multiModel(), this.selectedIds())
                .selection,
    );
    protected readonly multiRows = computed(() =>
        treeSelectMultiRows(
            this.nodes(),
            this.multiModel(),
            this.normalizedQuery(),
            this.expandedSet(),
        ),
    );
    protected readonly isEmpty = computed(() =>
        this.multiple()
            ? this.multiRows().length === 0
            : this.singleRows().length === 0,
    );
    protected readonly emptyMessage = computed(() =>
        this.normalizedQuery().length > 0 && this.nodes().length > 0
            ? this.noResultsText()
            : this.emptyText(),
    );

    protected onExpandedToggle(nodeId: string): void {
        const current = this.expandedIds();
        this.expandedIds.set(
            current.includes(nodeId)
                ? current.filter((id) => id !== nodeId)
                : [...current, nodeId],
        );
    }

    protected onSingleSelect(node: DsTreeNode): void {
        this.singleSelected.emit(node);
    }

    protected onMultiToggle(nodeId: string): void {
        const current = this.selectedIds();
        const next = toggleCheckboxTreeNode(
            this.multiModel(),
            current,
            nodeId,
        );
        const same =
            next.length === current.length &&
            next.every((id, index) => id === current[index]);
        if (!same) {
            this.multiChanged.emit(next);
        }
    }
}
