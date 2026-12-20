import type {
    IServerSideDatasource,
    IServerSideGetRowsParams,
    IServerSideGetRowsRequest,
} from "ag-grid-community";
import { Subscription } from "rxjs";
import type { Observable } from "rxjs";
import type {
    GridFilterModel,
    GridPage,
    GridQuery,
    GridSortItem,
} from "./grid-query.model";

function mapSortModel(
    request: IServerSideGetRowsRequest,
): readonly GridSortItem[] {
    const sortModel = Array.isArray(request.sortModel)
        ? request.sortModel
        : [];
    return sortModel
        .filter((item) => item.sort === "asc" || item.sort === "desc")
        .map((item) => ({
            colId: item.colId,
            direction: item.sort as "asc" | "desc",
        }));
}

function mapRequestToQuery(request: IServerSideGetRowsRequest): GridQuery {
    const startRow = request.startRow ?? 0;
    const endRow = request.endRow ?? startRow + 100;
    const pageSize = Math.max(1, endRow - startRow);
    return {
        pageIndex: Math.floor(startRow / pageSize),
        pageSize,
        startRow,
        endRow,
        sort: mapSortModel(request),
        filterModel: (request.filterModel as GridFilterModel) ?? null,
    };
}

/**
 * Optional Enterprise Server-Side Row Model datasource factory.
 * Uses only community type imports; widgets enable it by adding enterprise
 * modules to that grid's [modules] array.
 */
export function createServerSideDatasource<TData = unknown>(
    fetchPage: (query: GridQuery) => Observable<GridPage<TData>>,
): IServerSideDatasource<TData> {
    const subscriptions = new Set<Subscription>();
    return {
        getRows(params: IServerSideGetRowsParams<TData>): void {
            const query = mapRequestToQuery(params.request);
            const subscription = fetchPage(query).subscribe({
                next: (page) => {
                    subscriptions.delete(subscription);
                    params.success({
                        rowData: [...page.rows],
                        rowCount: page.total,
                    });
                },
                error: () => {
                    subscriptions.delete(subscription);
                    params.fail();
                },
            });
            subscriptions.add(subscription);
        },
        destroy(): void {
            for (const subscription of subscriptions) {
                subscription.unsubscribe();
            }
            subscriptions.clear();
        },
    };
}
