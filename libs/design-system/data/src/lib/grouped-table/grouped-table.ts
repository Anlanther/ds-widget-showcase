import {
    Component,
    computed,
    contentChildren,
    input,
    model,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsHierarchicalTable } from "../hierarchical-table/hierarchical-table";
import type {
    DsHierarchicalTableColumn,
    DsHierarchicalTableRow,
} from "../hierarchical-table/hierarchical-table.types";
import { DsTableCell, DsTableSort } from "../table/table";
import type {
    DsGroupedTableColumn,
    DsGroupedTableGroupField,
    DsGroupedTableRow,
    DsGroupedTableToggleEvent,
} from "./grouped-table.types";

interface GroupNode {
    readonly kind: "group";
    readonly key: string;
    readonly field: string;
    readonly fieldLabel: string;
    readonly value: string;
    readonly label: string;
    readonly rows: readonly DsGroupedTableRow[];
    readonly children: readonly TableNode[];
    readonly level: number;
}

interface RowNode {
    readonly kind: "row";
    readonly id: string;
    readonly row: DsGroupedTableRow;
    readonly index: number;
    readonly level: number;
}

type TableNode = GroupNode | RowNode;

function humanizeField(field: string): string {
    return field
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/[_-]+/g, " ")
        .trim()
        .replace(/^\w/, (character) => character.toUpperCase());
}

function buildGroupTree(
    entries: readonly { row: DsGroupedTableRow; index: number }[],
    groupFields: readonly DsGroupedTableGroupField[],
    depth: number,
    parentKey: string,
): readonly TableNode[] {
    if (depth >= groupFields.length) {
        return entries.map((entry) => ({
            kind: "row" as const,
            id: `row-${entry.index}`,
            row: entry.row,
            index: entry.index,
            level: depth,
        }));
    }

    const field = groupFields[depth];
    const buckets = new Map<
        string,
        { value: unknown; entries: { row: DsGroupedTableRow; index: number }[] }
    >();

    for (const entry of entries) {
        const value = entry.row[field.field];
        const bucketKey = String(value ?? "");
        let bucket = buckets.get(bucketKey);
        if (!bucket) {
            bucket = { value, entries: [] };
            buckets.set(bucketKey, bucket);
        }
        bucket.entries.push(entry);
    }

    return Array.from(buckets.entries()).map(([bucketKey, bucket]) => {
        const key =
            (parentKey ? parentKey + "/" : "") +
            field.field +
            "=" +
            encodeURIComponent(bucketKey);
        const label = field.format
            ? field.format(bucket.value)
            : String(bucket.value ?? "");
        return {
            kind: "group" as const,
            key,
            field: field.field,
            fieldLabel: field.label ?? humanizeField(field.field),
            value: bucketKey,
            label,
            rows: bucket.entries.map((entry) => entry.row),
            children: buildGroupTree(
                bucket.entries,
                groupFields,
                depth + 1,
                key,
            ),
            level: depth,
        };
    });
}

function collectGroupKeys(
    nodes: readonly TableNode[],
    keys: string[],
): string[] {
    for (const node of nodes) {
        if (node.kind === "group") {
            keys.push(node.key);
            collectGroupKeys(node.children, keys);
        }
    }
    return keys;
}

function indexGroups(
    nodes: readonly TableNode[],
): Map<string, GroupNode> {
    const index = new Map<string, GroupNode>();
    const visit = (list: readonly TableNode[]): void => {
        for (const node of list) {
            if (node.kind === "group") {
                index.set(node.key, node);
                visit(node.children);
            }
        }
    };
    visit(nodes);
    return index;
}

/** Data table that groups flat rows and renders counts and aggregates. */
@Component({
    selector: "ds-grouped-table",
    imports: [DsHierarchicalTable],
    templateUrl: "./grouped-table.html",
    styleUrl: "./grouped-table.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsGroupedTable {
    private readonly cellDirectives = contentChildren(DsTableCell);

    /** Flat source rows to group. */
    readonly rows = input<readonly DsGroupedTableRow[]>([]);
    /** Column definitions with optional cell, aggregate, and format callbacks. */
    readonly columns = input<readonly DsGroupedTableColumn[]>([]);
    /** Ordered grouping fields with labels and optional formatters. */
    readonly groupBy = input<readonly DsGroupedTableGroupField[]>([]);
    /** Expanded group keys; supports two-way binding. */
    readonly expandedGroupKeys = model<readonly string[]>([]);
    /** Selected data row id; supports two-way binding. */
    readonly selectedRowId = model<string | null>(null);
    /** Current sort state; supports two-way binding. */
    readonly sort = model<DsTableSort | null>(null);
    /** Blocks row selection while keeping group expansion available. */
    readonly readonly = input<boolean>(false);
    /** Accessible label fallback used when no visible label is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Reduces row or cell spacing for a denser presentation. */
    readonly dense = input<boolean>(false);
    /** Applies alternating row stripes. */
    readonly striped = input<boolean>(false);
    /** Applies row hover styling on hover-capable pointers. */
    readonly hoverable = input<boolean>(true);
    /** Draws a surrounding or cell border. */
    readonly bordered = input<boolean>(true);
    /** Keeps the table header sticky; defaults to true. */
    readonly stickyHeader = input<boolean>(true);
    /** Shows a loading state and disables interaction where applicable. */
    readonly loading = input<boolean>(false);
    /** Text shown in the loading status. */
    readonly loadingText = input<string>("Loading data");
    /** Text shown when there is no content to display. */
    readonly emptyText = input<string>("No data");
    /** Maximum height of the scrollable table panel. */
    readonly maxHeight = input<string | undefined>(undefined);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    readonly groupToggle = output<DsGroupedTableToggleEvent>();
    readonly rowSelect = output<DsGroupedTableRow>();

    private readonly entries = computed(() =>
        this.rows().map((row, index) => ({ row, index })),
    );
    private readonly tree = computed(() =>
        buildGroupTree(this.entries(), this.groupBy(), 0, ""),
    );
    private readonly expandedSet = computed(
        () => new Set(this.expandedGroupKeys()),
    );
    private readonly groupIndex = computed(() => indexGroups(this.tree()));
    protected readonly columnsForTable = computed<
        readonly DsHierarchicalTableColumn[]
    >(() =>
        this.columns().map((column) => ({
            id: column.id,
            header: column.header,
            sortable: column.sortable,
            align: column.align,
            width: column.width,
            aggregate: Boolean(column.aggregate || column.aggregateFn),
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
    protected readonly normalizedRows = computed<
        readonly DsHierarchicalTableRow[]
    >(() => {
        const output: DsHierarchicalTableRow[] = [];
        const expanded = this.expandedSet();

        const visit = (nodes: readonly TableNode[]): void => {
            for (const node of nodes) {
                if (node.kind === "group") {
                    const isExpanded = expanded.has(node.key);
                    const cells: Record<string, string> = {};
                    for (const column of this.columns()) {
                        cells[column.id] = this.aggregateText(
                            node.rows,
                            column,
                        );
                    }
                    output.push({
                        id: node.key,
                        kind: "group",
                        data: node,
                        level: node.level,
                        hasChildren: node.children.length > 0,
                        expanded: isExpanded,
                        selected: false,
                        disabled: false,
                        cells,
                        groupLabel: node.label,
                        groupFieldLabel: node.fieldLabel,
                        groupCount: node.rows.length,
                    });
                    if (isExpanded) {
                        visit(node.children);
                    }
                    continue;
                }

                const cells: Record<string, string> = {};
                for (const column of this.columns()) {
                    const value = column.cell
                        ? column.cell(node.row)
                        : node.row[column.id];
                    cells[column.id] =
                        value === null || value === undefined
                            ? ""
                            : String(value);
                }
                output.push({
                    id: node.id,
                    kind: "row",
                    data: node.row,
                    level: node.level,
                    hasChildren: false,
                    expanded: false,
                    selected: this.selectedRowId() === node.id,
                    disabled: false,
                    cells,
                });
            }
        };

        visit(this.tree());
        return output;
    });
    protected readonly selectable = computed(() => !this.readonly());

    expandAll(): void {
        this.expandedGroupKeys.set(collectGroupKeys(this.tree(), []));
    }

    collapseAll(): void {
        this.expandedGroupKeys.set([]);
    }

    protected onToggle(row: DsHierarchicalTableRow): void {
        const group = this.groupIndex().get(row.id);
        if (!group) {
            return;
        }
        const expanded = !this.expandedSet().has(group.key);
        const current = this.expandedGroupKeys();
        this.expandedGroupKeys.set(
            expanded
                ? [...current, group.key]
                : current.filter((key) => key !== group.key),
        );
        this.groupToggle.emit({
            key: group.key,
            field: group.field,
            fieldLabel: group.fieldLabel,
            value: group.label,
            expanded,
        });
    }

    protected onActivate(row: DsHierarchicalTableRow): void {
        if (this.readonly()) {
            return;
        }
        const index = Number(row.id.replace(/^row-/, ""));
        if (!Number.isInteger(index)) {
            return;
        }
        const data = this.rows()[index];
        if (!data) {
            return;
        }
        this.selectedRowId.set(row.id);
        this.rowSelect.emit(data);
    }

    private aggregateText(
        rows: readonly DsGroupedTableRow[],
        column: DsGroupedTableColumn,
    ): string {
        if (!column.aggregate && !column.aggregateFn) {
            return "";
        }
        const value = column.aggregateFn
            ? column.aggregateFn(rows)
            : rows.length;
        const text = column.aggregateFormat
            ? column.aggregateFormat(value)
            : value === null || value === undefined
              ? ""
              : String(value);
        return text ?? "";
    }
}
