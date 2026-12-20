export interface DsTreeNode {
    readonly id: string;
    readonly name: string;
    readonly children?: readonly DsTreeNode[];
    readonly disabled?: boolean;
}

export interface DsCheckboxTreeSelectedItem {
    readonly id: string;
    readonly name: string;
    readonly rootId: string;
    readonly rootName: string;
}

export type DsCheckboxTreeSelection = Readonly<
    Record<string, readonly DsCheckboxTreeSelectedItem[]>
>;

export interface DsCheckboxTreeChange {
    readonly selectedIds: readonly string[];
    readonly selectedItems: readonly DsCheckboxTreeSelectedItem[];
    readonly selection: DsCheckboxTreeSelection;
}

export interface DsCheckboxTreeSummaryGroup {
    readonly rootId: string;
    readonly rootName: string;
    readonly items: readonly DsCheckboxTreeSelectedItem[];
}
