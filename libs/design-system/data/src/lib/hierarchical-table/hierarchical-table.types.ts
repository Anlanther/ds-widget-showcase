import { TemplateRef } from "@angular/core";

export interface DsHierarchicalTableColumn {
    readonly id: string;
    readonly header: string;
    readonly sortable?: boolean;
    readonly align?: "start" | "center" | "end";
    readonly width?: string;
    readonly aggregate?: boolean;
}

export interface DsHierarchicalTableRow {
    readonly id: string;
    readonly kind: "group" | "row";
    readonly data: unknown;
    readonly level: number;
    readonly hasChildren: boolean;
    readonly expanded: boolean;
    readonly selected: boolean;
    readonly disabled: boolean;
    readonly cells: Readonly<Record<string, string>>;
    readonly groupLabel?: string;
    readonly groupFieldLabel?: string;
    readonly groupCount?: number;
}

export interface DsHierarchicalTableCellContext {
    readonly $implicit: string;
    readonly value: string;
    readonly row: unknown;
    readonly rowId: string;
    readonly columnId: string;
    readonly level: number;
}

export type DsHierarchicalCellTemplates = ReadonlyMap<
    string,
    TemplateRef<unknown>
>;
