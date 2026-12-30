import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input, model, output } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon, DsSpinner } from "@design-system/ui";
import { DsSortDirection, DsSortHeader } from "../sort-header/sort-header";
import type { DsTableSort } from "../table/table";
import type {
    DsHierarchicalCellTemplates,
    DsHierarchicalTableCellContext,
    DsHierarchicalTableColumn,
    DsHierarchicalTableRow,
} from "./hierarchical-table.types";

@Component({
    selector: "ds-hierarchical-table",
    imports: [DsIcon, DsSortHeader, DsSpinner, NgTemplateOutlet],
    templateUrl: "./hierarchical-table.html",
    styleUrl: "./hierarchical-table.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsHierarchicalTable {
    readonly columns = input<readonly DsHierarchicalTableColumn[]>([]);
    readonly rows = input<readonly DsHierarchicalTableRow[]>([]);
    readonly mode = input<"tree" | "group">("tree");
    readonly cellTemplates = input<DsHierarchicalCellTemplates>(new Map());
    readonly sort = model<DsTableSort | null>(null);
    readonly selectable = input<boolean>(true);
    readonly loading = input<boolean>(false);
    readonly loadingText = input<string>("Loading data");
    readonly emptyText = input<string>("No data");
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly dense = input<boolean>(false);
    readonly striped = input<boolean>(false);
    readonly hoverable = input<boolean>(true);
    readonly bordered = input<boolean>(true);
    readonly stickyHeader = input<boolean>(false);
    readonly maxHeight = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);

    readonly rowActivate = output<DsHierarchicalTableRow>();
    readonly rowToggle = output<DsHierarchicalTableRow>();

    protected readonly groupCellSpan = computed(() => {
        const columns = this.columns();
        const firstAggregate = columns.findIndex(
            (column) => column.aggregate,
        );
        if (firstAggregate < 0) {
            return Math.max(columns.length, 1);
        }
        return Math.max(firstAggregate, 1);
    });

    protected readonly aggregateColumns = computed(() =>
        this.columns().slice(this.groupCellSpan()),
    );

    protected cellTemplate(
        columnId: string,
    ): import("@angular/core").TemplateRef<unknown> | null {
        return this.cellTemplates().get(columnId) ?? null;
    }

    protected cellValue(
        row: DsHierarchicalTableRow,
        column: DsHierarchicalTableColumn,
    ): string {
        return row.cells[column.id] ?? "";
    }

    protected cellContext(
        row: DsHierarchicalTableRow,
        column: DsHierarchicalTableColumn,
    ): DsHierarchicalTableCellContext {
        const value = this.cellValue(row, column);
        return {
            $implicit: value,
            value,
            row: row.data,
            rowId: row.id,
            columnId: column.id,
            level: row.level,
        };
    }

    protected sortDirection(columnId: string): DsSortDirection | null {
        const sort = this.sort();
        if (!sort || sort.columnId !== columnId) {
            return null;
        }
        return sort.direction;
    }

    protected ariaSort(column: DsHierarchicalTableColumn): string | null {
        if (!column.sortable) {
            return null;
        }
        const direction = this.sortDirection(column.id);
        if (direction === "asc") {
            return "ascending";
        }
        if (direction === "desc") {
            return "descending";
        }
        return "none";
    }

    protected onSortRequest(
        column: DsHierarchicalTableColumn,
        direction: DsSortDirection,
    ): void {
        if (!column.sortable) {
            return;
        }
        this.sort.set({ columnId: column.id, direction });
    }

    protected onRowClick(row: DsHierarchicalTableRow): void {
        if (row.disabled) {
            return;
        }
        if (row.kind === "group") {
            this.rowToggle.emit(row);
            return;
        }
        if (this.selectable()) {
            this.rowActivate.emit(row);
        }
    }

    protected onRowKeydown(
        event: KeyboardEvent,
        row: DsHierarchicalTableRow,
    ): void {
        if (event.key !== "Enter" && event.key !== " ") {
            return;
        }
        event.preventDefault();
        this.onRowClick(row);
    }

    protected onToggle(
        event: MouseEvent,
        row: DsHierarchicalTableRow,
    ): void {
        event.stopPropagation();
        if (row.disabled) {
            return;
        }
        this.rowToggle.emit(row);
    }
}
