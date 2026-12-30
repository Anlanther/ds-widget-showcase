export type DsTreeTableRow = Readonly<Record<string, unknown>>;

export interface DsTreeTableNode<T = DsTreeTableRow> {
    readonly id: string;
    readonly data: T;
    readonly children?: readonly DsTreeTableNode<T>[];
    readonly disabled?: boolean;
}

export interface DsTreeTableColumn<T = DsTreeTableRow> {
    readonly id: string;
    readonly header: string;
    readonly sortable?: boolean;
    readonly align?: "start" | "center" | "end";
    readonly width?: string;
    readonly value?: (data: T, node: DsTreeTableNode<T>) => unknown;
    readonly format?: (value: unknown, node: DsTreeTableNode<T>) => string;
    readonly rollup?: (childValues: readonly unknown[]) => unknown;
}

export interface DsTreeTableToggleEvent<T = DsTreeTableRow> {
    readonly node: DsTreeTableNode<T>;
    readonly expanded: boolean;
}
