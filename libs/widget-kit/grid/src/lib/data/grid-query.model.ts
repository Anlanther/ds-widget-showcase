import type { GridApi } from "ag-grid-community";

export type GridSortDirection = "asc" | "desc";

export interface GridSortItem {
    readonly colId: string;
    readonly direction: GridSortDirection;
}

export type GridFilterModel = Readonly<Record<string, unknown>> | null;

export interface GridQuery {
    readonly pageIndex: number;
    readonly pageSize: number;
    readonly startRow: number;
    readonly endRow: number;
    readonly sort: readonly GridSortItem[];
    readonly filterModel: GridFilterModel;
}

export interface GridPage<TData = unknown> {
    readonly rows: readonly TData[];
    readonly total: number;
}

export interface GridServerQueryOptions<TData = unknown> {
    readonly fetchPage: (
        query: GridQuery,
    ) => import("rxjs").Observable<GridPage<TData>>;
    readonly pageSize?: number;
}

export function readGridSortModel(api: GridApi): readonly GridSortItem[] {
    return api
        .getColumnState()
        .filter(
            (column) => column.sort === "asc" || column.sort === "desc",
        )
        .sort(
            (first, second) =>
                (first.sortIndex ?? 0) - (second.sortIndex ?? 0),
        )
        .map((column) => ({
            colId: column.colId,
            direction: column.sort as GridSortDirection,
        }));
}

export function readGridFilterModel(api: GridApi): GridFilterModel {
    const model = api.getFilterModel() as Record<string, unknown>;
    return Object.keys(model).length > 0 ? model : null;
}
