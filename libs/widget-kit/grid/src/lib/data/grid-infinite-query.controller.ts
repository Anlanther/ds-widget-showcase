import { signal } from "@angular/core";
import type {
    GridApi,
    IDatasource,
    IGetRowsParams,
    SortModelItem,
} from "ag-grid-community";
import { Subscription } from "rxjs";
import type { Observable } from "rxjs";
import type {
    GridFilterModel,
    GridPage,
    GridQuery,
    GridSortItem,
} from "./grid-query.model";

export interface GridInfiniteQueryOptions<TData = unknown> {
    readonly fetchPage: (query: GridQuery) => Observable<GridPage<TData>>;
    readonly pageSize?: number;
}

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Server data could not be loaded.";
}

function mapSortModel(
    sortModel: readonly SortModelItem[],
): readonly GridSortItem[] {
    const sort: GridSortItem[] = [];
    for (const item of sortModel) {
        if (item.sort === "asc" || item.sort === "desc") {
            sort.push({ colId: item.colId, direction: item.sort });
        }
    }
    return sort;
}

interface RequestEntry {
    readonly subscription: Subscription;
}

/**
 * Community server-paged query controller built on the Infinite Row Model.
 * AG Grid passes sort and filter models to the datasource so every request is
 * applied by the backend to the full dataset before slicing a page. External
 * pagination controls drive the grid's pagination API while this controller
 * exposes reactive page, total, loading, and error state.
 */
export class GridInfiniteQueryController<TData = unknown> {
    private readonly totalState = signal(0, {
        debugName: "gridInfiniteQuery.total",
    });
    private readonly pageIndexState = signal(0, {
        debugName: "gridInfiniteQuery.pageIndex",
    });
    private readonly pageSizeState = signal(10, {
        debugName: "gridInfiniteQuery.pageSize",
    });
    private readonly loadingState = signal(false, {
        debugName: "gridInfiniteQuery.loading",
    });
    private readonly errorState = signal<string | null>(null, {
        debugName: "gridInfiniteQuery.error",
    });
    private readonly subscriptions = new Map<string, RequestEntry>();
    private api: GridApi<TData> | undefined;

    readonly total = this.totalState.asReadonly();
    readonly pageIndex = this.pageIndexState.asReadonly();
    readonly pageSize = this.pageSizeState.asReadonly();
    readonly loading = this.loadingState.asReadonly();
    readonly error = this.errorState.asReadonly();
    readonly datasource: IDatasource = {
        getRows: (params: IGetRowsParams<TData>) => this.getRows(params),
        destroy: () => this.cancelPending(),
    };

    constructor(private readonly options: GridInfiniteQueryOptions<TData>) {
        this.pageSizeState.set(Math.max(1, Math.floor(options.pageSize ?? 10)));
    }

    attach(api: GridApi<TData>): void {
        this.api = api;
        const pageIndex = api.paginationGetCurrentPage();
        const pageSize = api.paginationGetPageSize();
        this.pageIndexState.set(pageIndex);
        if (Number.isFinite(pageSize) && pageSize > 0) {
            this.pageSizeState.set(pageSize);
        }
    }

    detach(): void {
        this.api = undefined;
        this.cancelPending();
    }

    goToPage(pageIndex: number): void {
        const next = Math.max(0, Math.floor(pageIndex));
        const api = this.api;
        if (!api) {
            this.pageIndexState.set(next);
            return;
        }
        api.paginationGoToPage(next);
        this.pageIndexState.set(api.paginationGetCurrentPage());
    }

    setPageSize(pageSize: number): void {
        const next = Math.max(1, Math.floor(pageSize));
        if (next === this.pageSizeState()) {
            return;
        }
        this.pageSizeState.set(next);
        this.pageIndexState.set(0);
        const api = this.api;
        if (!api) {
            return;
        }
        // Updating cacheBlockSize resets the infinite cache; re-assigning
        // the datasource as well would issue a second sequential block load.
        api.setGridOption("cacheBlockSize", next);
        api.setGridOption("paginationPageSize", next);
        api.paginationGoToPage(0);
    }

    refresh(): void {
        this.errorState.set(null);
        this.api?.purgeInfiniteCache();
    }

    dispose(): void {
        this.detach();
    }

    private getRows(params: IGetRowsParams<TData>): void {
        const pageSize = Math.max(1, params.endRow - params.startRow);
        const pageIndex = Math.floor(params.startRow / pageSize);
        const query: GridQuery = {
            pageIndex,
            pageSize,
            startRow: params.startRow,
            endRow: params.endRow,
            sort: mapSortModel(params.sortModel),
            filterModel: (params.filterModel as GridFilterModel) ?? null,
        };
        this.pageIndexState.set(pageIndex);
        this.pageSizeState.set(pageSize);
        const key = JSON.stringify({
            startRow: query.startRow,
            endRow: query.endRow,
            sort: query.sort,
            filterModel: query.filterModel,
        });
        const existing = this.subscriptions.get(key);
        if (existing) {
            this.subscriptions.delete(key);
            existing.subscription.unsubscribe();
        }
        const entry: RequestEntry = { subscription: new Subscription() };
        this.subscriptions.set(key, entry);
        this.loadingState.set(true);
        this.errorState.set(null);
        const inner = this.options.fetchPage(query).subscribe({
            next: (page) => {
                if (this.subscriptions.get(key) !== entry) {
                    return;
                }
                this.subscriptions.delete(key);
                this.updateLoading();
                this.totalState.set(page.total);
                params.successCallback([...page.rows], page.total);
            },
            error: (error: unknown) => {
                if (this.subscriptions.get(key) !== entry) {
                    return;
                }
                this.subscriptions.delete(key);
                this.updateLoading();
                this.errorState.set(toErrorMessage(error));
                params.failCallback();
            },
        });
        if (this.subscriptions.get(key) === entry) {
            entry.subscription.add(inner);
        } else {
            inner.unsubscribe();
        }
    }

    private updateLoading(): void {
        this.loadingState.set(this.subscriptions.size > 0);
    }

    private cancelPending(): void {
        for (const entry of this.subscriptions.values()) {
            entry.subscription.unsubscribe();
        }
        this.subscriptions.clear();
        this.loadingState.set(false);
    }
}
