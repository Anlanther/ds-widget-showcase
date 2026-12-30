import { Component, computed, contentChildren, input, model, output } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import {
    DsHierarchyNode,
    buildHierarchyView,
    computeHierarchyRollup,
} from "@design-system/tree";
import { DsHierarchicalTable } from "../hierarchical-table/hierarchical-table";
import type {
    DsHierarchicalTableColumn,
    DsHierarchicalTableRow,
} from "../hierarchical-table/hierarchical-table.types";
import { DsTableCell, DsTableSort } from "../table/table";
import type {
    DsTreeTableColumn,
    DsTreeTableNode,
    DsTreeTableToggleEvent,
} from "./tree-table.types";

function toHierarchyNodes(
    nodes: readonly DsTreeTableNode[],
): readonly DsHierarchyNode<DsTreeTableNode>[] {
    return nodes.map((node) => ({
        id: node.id,
        data: node,
        disabled: node.disabled,
        children: node.children?.length
            ? toHierarchyNodes(node.children)
            : undefined,
    }));
}

function collectBranchIds(nodes: readonly DsTreeTableNode[]): string[] {
    const ids: string[] = [];
    const visit = (list: readonly DsTreeTableNode[]): void => {
        for (const node of list) {
            if (node.children?.length) {
                ids.push(node.id);
                visit(node.children);
            }
        }
    };
    visit(nodes);
    return ids;
}

function indexNodes(
    nodes: readonly DsTreeTableNode[],
): Map<string, DsTreeTableNode> {
    const index = new Map<string, DsTreeTableNode>();
    const visit = (list: readonly DsTreeTableNode[]): void => {
        for (const node of list) {
            index.set(node.id, node);
            if (node.children?.length) {
                visit(node.children);
            }
        }
    };
    visit(nodes);
    return index;
}

@Component({
    selector: "ds-tree-table",
    imports: [DsHierarchicalTable],
    templateUrl: "./tree-table.html",
    styleUrl: "./tree-table.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsTreeTable {
    private readonly cellDirectives = contentChildren(DsTableCell);

    readonly nodes = input<readonly DsTreeTableNode[]>([]);
    readonly columns = input<readonly DsTreeTableColumn[]>([]);
    readonly expandedIds = model<readonly string[]>([]);
    readonly selectedId = model<string | null>(null);
    readonly sort = model<DsTableSort | null>(null);
    readonly readonly = input<boolean>(false);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly dense = input<boolean>(false);
    readonly striped = input<boolean>(false);
    readonly hoverable = input<boolean>(true);
    readonly bordered = input<boolean>(true);
    readonly stickyHeader = input<boolean>(true);
    readonly loading = input<boolean>(false);
    readonly loadingText = input<string>("Loading data");
    readonly emptyText = input<string>("No data");
    readonly maxHeight = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);

    readonly nodeToggle = output<DsTreeTableToggleEvent>();
    readonly nodeSelect = output<DsTreeTableNode["data"]>();

    private readonly hierarchyNodes = computed(() =>
        toHierarchyNodes(this.nodes()),
    );
    private readonly expandedSet = computed(
        () => new Set(this.expandedIds()),
    );
    private readonly nodeIndex = computed(() => indexNodes(this.nodes()));
    protected readonly columnsForTable = computed<
        readonly DsHierarchicalTableColumn[]
    >(() =>
        this.columns().map((column) => ({
            id: column.id,
            header: column.header,
            sortable: column.sortable,
            align: column.align,
            width: column.width,
        })),
    );
    protected readonly cellTemplates = computed(() => {
        const templates = new Map<
            string,
            import("@angular/core").TemplateRef<unknown>
        >();
        for (const directive of this.cellDirectives()) {
            templates.set(directive.column(), directive.template);
        }
        return templates;
    });
    private readonly rollupMaps = computed(() => {
        const maps = new Map<string, ReadonlyMap<string, unknown>>();
        for (const column of this.columns()) {
            if (!column.rollup) {
                continue;
            }
            maps.set(
                column.id,
                computeHierarchyRollup(
                    this.hierarchyNodes(),
                    (node, childValues) => {
                        const data = node.data;
                        if (data.children?.length) {
                            return column.rollup?.(childValues);
                        }
                        return this.rawValue(data.data, data, column);
                    },
                ),
            );
        }
        return maps;
    });
    protected readonly normalizedRows = computed<
        readonly DsHierarchicalTableRow[]
    >(() =>
        buildHierarchyView(
            this.hierarchyNodes(),
            this.expandedSet(),
        ).map((row) => {
            const node = row.node.data;
            const cells: Record<string, string> = {};
            for (const column of this.columns()) {
                const rollupMap = this.rollupMaps().get(column.id);
                const value = rollupMap
                    ? rollupMap.get(node.id)
                    : this.rawValue(node.data, node, column);
                const formatted = column.format
                    ? column.format(value, node)
                    : value === null || value === undefined
                      ? ""
                      : String(value);
                cells[column.id] = formatted ?? "";
            }
            return {
                id: row.id,
                kind: "row" as const,
                data: node.data,
                level: row.level,
                hasChildren: row.hasChildren,
                expanded: row.isExpanded,
                selected: this.selectedId() === node.id,
                disabled: Boolean(node.disabled),
                cells,
            };
        }),
    );
    protected readonly selectable = computed(() => !this.readonly());

    expandAll(): void {
        this.expandedIds.set(collectBranchIds(this.nodes()));
    }

    collapseAll(): void {
        this.expandedIds.set([]);
    }

    protected onToggle(row: DsHierarchicalTableRow): void {
        const node = this.nodeIndex().get(row.id);
        if (!node) {
            return;
        }
        const expanded = !this.expandedSet().has(node.id);
        const current = this.expandedIds();
        this.expandedIds.set(
            expanded
                ? [...current, node.id]
                : current.filter((id) => id !== node.id),
        );
        this.nodeToggle.emit({ node, expanded });
    }

    protected onActivate(row: DsHierarchicalTableRow): void {
        if (this.readonly()) {
            return;
        }
        const node = this.nodeIndex().get(row.id);
        if (!node) {
            return;
        }
        this.selectedId.set(node.id);
        this.nodeSelect.emit(node.data);
    }

    private rawValue(
        data: DsTreeTableNode["data"],
        node: DsTreeTableNode,
        column: DsTreeTableColumn,
    ): unknown {
        if (column.value) {
            return column.value(data, node);
        }
        return (data as Readonly<Record<string, unknown>>)[column.id];
    }
}
