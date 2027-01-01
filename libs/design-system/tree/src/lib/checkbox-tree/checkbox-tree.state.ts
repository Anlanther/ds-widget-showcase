import {
    Signal,
    WritableSignal,
    computed,
    linkedSignal,
    signal,
} from "@angular/core";
import {
    DsCheckboxTreeChange,
    DsCheckboxTreeSelection,
    DsTreeNode,
} from "./checkbox-tree.types";
import {
    CheckboxTreeModel,
    CheckboxTreeSelectionState,
    DsCheckboxTreeNodeView,
    buildCheckboxTreeModel,
    buildVisibleCheckboxTree,
    createCheckboxTreeSelection,
    filterCheckboxTree,
    toggleCheckboxTreeNode,
} from "./utils/checkbox-tree.utils";

export interface DsCheckboxTreeStateSources {
    readonly nodes: Signal<readonly DsTreeNode[]>;
    readonly value: WritableSignal<readonly string[]>;
    readonly expandedIds: WritableSignal<readonly string[]>;
    readonly query: WritableSignal<string>;
}

/**
 * Component-local state model for a single checkbox tree instance.
 * Holds derived signals and selection, expansion, and filter intent methods.
 */
export class CheckboxTreeState {
    private readonly model: Signal<CheckboxTreeModel>;
    private readonly normalizedQuery: Signal<string>;
    private readonly expandedSet: Signal<ReadonlySet<string>>;
    private readonly collapsedDuringFilter: WritableSignal<ReadonlySet<string>>;
    private readonly selectionState: Signal<CheckboxTreeSelectionState>;
    private readonly focusedId = signal<string | null>(null);

    readonly isFiltering: Signal<boolean>;
    readonly visibleNodes: Signal<readonly DsCheckboxTreeNodeView[]>;
    readonly activeNodeId: Signal<string | null>;
    readonly selection: Signal<DsCheckboxTreeSelection>;

    constructor(private readonly sources: DsCheckboxTreeStateSources) {
        this.model = computed(() =>
            buildCheckboxTreeModel(
                this.sources.nodes(),
                new Set(this.sources.value()),
            ),
        );
        this.normalizedQuery = computed(() =>
            this.sources.query().trim().toLowerCase(),
        );
        this.expandedSet = computed(() => new Set(this.sources.expandedIds()));
        this.collapsedDuringFilter = linkedSignal<string, ReadonlySet<string>>({
            source: this.sources.query,
            computation: () => new Set<string>(),
            debugName: "dsCheckboxTree.collapsedDuringFilter",
        });
        this.selectionState = computed(() =>
            createCheckboxTreeSelection(this.model(), this.sources.value()),
        );
        this.isFiltering = computed(() => this.normalizedQuery().length > 0);
        this.visibleNodes = computed(() => {
            const query = this.normalizedQuery();
            const filtered = filterCheckboxTree(this.model().roots, query);
            return buildVisibleCheckboxTree(
                filtered,
                this.expandedSet(),
                query.length > 0,
                this.collapsedDuringFilter(),
            );
        });
        this.activeNodeId = computed(() => {
            const visible = this.visibleNodes();
            const current = this.focusedId();
            if (current && visible.some((node) => node.id === current)) {
                return current;
            }
            return visible[0]?.id ?? null;
        });
        this.selection = computed(() => this.selectionState().selection);
    }

    setQuery(query: string): void {
        this.sources.query.set(query);
    }

    setActiveNode(nodeId: string): void {
        this.focusedId.set(nodeId);
    }

    setExpanded(nodeId: string, expanded: boolean): void {
        if (this.isFiltering()) {
            const next = new Set(this.collapsedDuringFilter());
            if (expanded) {
                next.delete(nodeId);
            } else {
                next.add(nodeId);
            }
            this.collapsedDuringFilter.set(next);
            return;
        }

        const current = this.sources.expandedIds();
        const isExpanded = current.includes(nodeId);
        if (expanded === isExpanded) {
            return;
        }
        this.sources.expandedIds.set(
            expanded
                ? [...current, nodeId]
                : current.filter((id) => id !== nodeId),
        );
    }

    toggleNode(nodeId: string): DsCheckboxTreeChange | null {
        const model = this.model();
        const normalized = this.selectionState().selectedIds;
        const next = toggleCheckboxTreeNode(model, normalized, nodeId);
        if (next === normalized) {
            return null;
        }

        const state = createCheckboxTreeSelection(model, next);
        this.sources.value.set(state.selectedIds);
        return {
            selectedIds: state.selectedIds,
            selectedItems: state.selectedItems,
            selection: state.selection,
        };
    }
}
