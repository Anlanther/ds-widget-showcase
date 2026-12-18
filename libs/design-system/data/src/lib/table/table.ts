import { NgTemplateOutlet } from "@angular/common";
import {
    ChangeDetectionStrategy,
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

@Directive({
    selector: "[dsTableCell]",
})
export class DsTableCell {
    readonly column = input.required<string>({ alias: "dsTableCell" });
    readonly template = inject(TemplateRef<unknown>);
}

@Component({
    selector: "ds-table",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsSortHeader, DsSpinner, NgTemplateOutlet],
    templateUrl: "./table.html",
    styleUrl: "./table.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsTable {
    private readonly cellDirectives = contentChildren(DsTableCell);

    readonly columns = input<readonly DsTableColumn[]>([]);
    readonly rows = input<readonly DsTableRow[]>([]);
    readonly sort = model<DsTableSort | null>(null);
    readonly caption = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly dense = input<boolean>(false);
    readonly striped = input<boolean>(false);
    readonly hoverable = input<boolean>(true);
    readonly bordered = input<boolean>(true);
    readonly stickyHeader = input<boolean>(false);
    readonly loading = input<boolean>(false);
    readonly loadingText = input<string>("Loading data");
    readonly emptyText = input<string>("No data");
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
