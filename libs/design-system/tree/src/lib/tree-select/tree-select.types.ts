export type DsTreeSelectValue = string | readonly string[] | null;

export interface DsTreeSelectChange {
    readonly value: DsTreeSelectValue;
    readonly selectedIds: readonly string[];
}
