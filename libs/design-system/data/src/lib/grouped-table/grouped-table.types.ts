export type DsGroupedTableRow = Readonly<Record<string, unknown>>;

export interface DsGroupedTableColumn<T = DsGroupedTableRow> {
    readonly id: string;
    readonly header: string;
    readonly sortable?: boolean;
    readonly align?: "start" | "center" | "end";
    readonly width?: string;
    readonly cell?: (row: T) => string | number | null | undefined;
    readonly aggregate?: boolean;
    readonly aggregateFn?: (rows: readonly T[]) => unknown;
    readonly aggregateFormat?: (value: unknown) => string;
}

export interface DsGroupedTableGroupField {
    readonly field: string;
    readonly label?: string;
    readonly format?: (value: unknown) => string;
}

export interface DsGroupedTableToggleEvent {
    readonly key: string;
    readonly field: string;
    readonly fieldLabel: string;
    readonly value: string;
    readonly expanded: boolean;
}
