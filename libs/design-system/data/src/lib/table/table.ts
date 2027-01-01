import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    Directive,
    TemplateRef,
    computed,
    contentChildren,
    inject,
    input,
    model,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsSpinner } from "@design-system/ui";
import { DsSortDirection, DsSortHeader } from "../sort-header/sort-header";

export interface DsTableColumn {
    readonly id: string;
    readonly header: string;
    readonly sortable?: boolean;
    readonly align?: "start" | "center" | "end";
    readonly width?: string;
    readonly cell?: (row: DsTableRow) => string | number;
}

export type DsTableRow = Readonly<Record<string, unknown>>;

export interface DsTableSort {
    readonly columnId: string;
    readonly direction: DsSortDirection;
}

/** Attribute directive that marks a template as a custom table cell template. */
@Directive({
    selector: "[dsTableCell]",
})
export class DsTableCell {
    /** Column id that this cell template targets. */
    readonly column = input.required<string>({ alias: "dsTableCell" });
    readonly template = inject(TemplateRef<unknown>);
}

/** Standalone data table with sorting, loading, empty, and cell template support. */
@Component({
    selector: "ds-table",
    imports: [DsSortHeader, DsSpinner, NgTemplateOutlet],
    templateUrl: "./table.html",
    styleUrl: "./table.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsTable {
    private readonly cellDirectives = contentChildren(DsTableCell);

    /** Column definitions for the table. */
    readonly columns = input<readonly DsTableColumn[]>([]);
    /** Row records for the table. */
    readonly rows = input<readonly DsTableRow[]>([]);
    /** Current sort state; supports two-way binding. */
    readonly sort = model<DsTableSort | null>(null);
    /** Optional table caption; suppresses the aria-label fallback. */
    readonly caption = input<string | undefined>(undefined);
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
    /** Keeps the table header sticky. */
    readonly stickyHeader = input<boolean>(false);
    /** Shows a loading status row instead of data rows. */
    readonly loading = input<boolean>(false);
    /** Spinner label and loading status text. */
    readonly loadingText = input<string>("Loading data");
    /** Text shown when the table has no rows. */
    readonly emptyText = input<string>("No data");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly cellTemplates = computed(() => {
        const map = new Map<string, TemplateRef<unknown>>();
        for (const directive of this.cellDirectives()) {
            map.set(directive.column(), directive.template);
        }
        return map;
    });

    protected cellTemplate(columnId: string): TemplateRef<unknown> | null {
        return this.cellTemplates().get(columnId) ?? null;
    }

    protected cellValue(row: DsTableRow, column: DsTableColumn): string {
        if (column.cell) {
            return String(column.cell(row));
        }
        const value = row[column.id];
        return value === null || value === undefined ? "" : String(value);
    }

    protected sortDirection(columnId: string): DsSortDirection | null {
        const sort = this.sort();
        if (!sort || sort.columnId !== columnId) {
            return null;
        }
        return sort.direction;
    }

    protected ariaSort(column: DsTableColumn): string | null {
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
        column: DsTableColumn,
        direction: DsSortDirection,
    ): void {
        if (!column.sortable) {
            return;
        }
        this.sort.set({ columnId: column.id, direction });
    }
}
