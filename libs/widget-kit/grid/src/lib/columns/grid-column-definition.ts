import type {
    ColDef,
    ColGroupDef,
    ColumnState,
    GridApi,
    GridState,
} from "ag-grid-community";

export interface ApplyGridColumnDefinitionsOptions {
    readonly preserveState?: boolean;
}

/**
 * Applies view-level column state changes to a selected subset of columns
 * without replacing column definitions.
 */
export function applyGridColumnViewChanges(
    api: GridApi,
    changes: readonly ColumnState[],
    applyOrder = false,
): boolean {
    if (changes.length === 0) {
        return true;
    }
    return api.applyColumnState({
        state: [...changes],
        applyOrder,
    });
}

/**
 * Applies new column definitions while preserving the previous grid state for
 * columns and sections that still exist. AG Grid resets column state when
 * column definitions are replaced, so the state is captured and restored.
 */
export function applyGridColumnDefinitions<TData>(
    api: GridApi<TData>,
    columnDefs: readonly (ColDef<TData> | ColGroupDef<TData>)[],
    options: ApplyGridColumnDefinitionsOptions = {},
): void {
    const previousState: GridState | undefined =
        options.preserveState === false ? undefined : api.getState();
    api.setGridOption("columnDefs", [...columnDefs]);
    if (previousState) {
        api.setState(previousState, ["filter", "pagination"]);
    }
}
