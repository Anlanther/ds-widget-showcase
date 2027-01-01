# Grid Data and Server Queries

`@widget-kit/grid` provides a small query contract, AG Grid filter translation, a Community server-paged controller based on the Infinite Row Model, and a prepared Enterprise Server-Side Row Model datasource.

## Query contract

`GridQuery` is the backend-neutral request shape passed to domain services:

```ts
interface GridQuery {
    readonly pageIndex: number;
    readonly pageSize: number;
    readonly startRow: number;
    readonly endRow: number;
    readonly sort: readonly GridSortItem[];
    readonly filterModel: GridFilterModel;
}

interface GridPage<TData> {
    readonly rows: readonly TData[];
    readonly total: number;
}
```

`GridInfiniteQueryOptions<TData>` accepts `fetchPage(query)` returning an Observable of `GridPage<TData>` and an optional initial `pageSize`.
Domain services own translating `GridQuery` into their own typed query models and applying filtering and sorting to the full dataset before slicing.

## Community server-paged grid

Use AG Grid's Infinite Row Model with `GridInfiniteQueryController` when the backend must filter, sort, and page the full dataset and the project uses Community modules.
AG Grid passes the active sort and filter models to the datasource, so no local filtering or sorting is applied to the loaded page.

```ts
protected readonly serverQuery = new GridInfiniteQueryController<Order>({
    fetchPage: (query) => this.fetchServerPage(query),
    pageSize: 5,
});

protected onServerGridReady(event: GridReadyEvent<Order>): void {
    this.serverQuery.attach(event.api);
}
```

Grid template composition:

```html
<ag-grid-angular
    [modules]="serverModules"
    [theme]="theme"
    [columnDefs]="serverColumnDefs"
    [defaultColDef]="defaultColDef"
    [rowModelType]="'infinite'"
    [datasource]="serverQuery.datasource"
    [cacheBlockSize]="serverQuery.pageSize()"
    [pagination]="true"
    [paginationPageSize]="serverQuery.pageSize()"
    [paginationPageSizeSelector]="paginationPageSizes"
    [suppressPaginationPanel]="true"
    [maxBlocksInCache]="2"
    [loading]="serverQuery.loading()"
    [getRowId]="getRowId"
    [context]="gridContext"
    [initialState]="serverInitialState()"
    [localeText]="gridLocaleText"
    (gridReady)="onServerGridReady($event)"
    (stateUpdated)="onServerStateUpdated($event)"
/>

<ds-paginator
    [length]="serverQuery.total()"
    [pageIndex]="serverQuery.pageIndex()"
    [pageSize]="serverQuery.pageSize()"
    [pageSizeOptions]="paginationPageSizes"
    (page)="onServerPage($event)"
/>
```

The controller exposes `total`, `pageIndex`, `pageSize`, `loading`, and `error` signals, a stable `datasource`, and these methods:

- `attach(api)` - stores the grid API and reads initial page state.
- `detach()` - forgets the API and cancels pending requests.
- `goToPage(pageIndex)` - calls `api.paginationGoToPage()` for external paginator navigation.
- `setPageSize(pageSize)` - updates `paginationPageSize` and `cacheBlockSize`, resets the datasource cache, and returns to page 0.
- `refresh()` - clears the error and purges the infinite cache to reload the visible block.
- `dispose()` - detaches and cancels pending requests.

When `ds-paginator` emits a page event, call `setPageSize` when the size changed and otherwise call `goToPage`.
`maxBlocksInCache` can stay small because each page is a block; `cacheBlockSize` and `paginationPageSize` must match so page navigation fetches exactly the requested page.
Set `paginationPageSizeSelector` to the same size list used by `ds-paginator`; AG Grid dev validation reports a warning when the page size is not included in the selector.
Register `LocaleModule` on a server grid that binds `[localeText]="gridLocaleText"`, and register `EventApiModule` when the same grid uses `GridStateController`.

The Infinite Row Model shows no built-in loading overlay by default; binding `[loading]` to `serverQuery.loading()` uses the shared loading overlay while a block is in flight.
On error the controller calls `params.failCallback()`, sets `error`, and the widget renders an error banner with a Retry action that calls `refresh()`.

## Filter translation

AG Grid filter models are not a backend contract.
`translateAgGridFilterModel(filterModel)` translates supported simple filters into a typed `GridFilter` union:

- Text filters: `contains`, `notContains`, `equals`, `notEqual`, `startsWith`, `endsWith`, `blank`, `notBlank`.
- Number filters: `equals`, `notEqual`, `lessThan`, `lessThanOrEqual`, `greaterThan`, `greaterThanOrEqual`, `inRange`.
- Date filters: `equals`, `notEqual`, `lessThan`, `greaterThan`, `inRange`.

Unsupported filter shapes, such as multi-condition filters, throw `UnsupportedGridFilterError` rather than silently applying to the loaded page.
Map the translated filters to domain query fields in the widget's data adapter and return `throwError(() => error)` when translation fails so the controller surfaces the error in the grid banner.
Set `filter: false` or a supported filter type on column specs whose filters cannot be mapped to the backend.
For date columns used in server queries, set `filter: "agDateColumnFilter"` and register `DateFilterModule`; the built-in date display rule otherwise defaults to a text filter.

Column filters and sorting in the Infinite Row Model are driven entirely by the backend query; do not use `alwaysPassFilter` or zero-comparator workarounds with it.

## Enterprise Server-Side Row Model preparation

`createServerSideDatasource(fetchPage)` returns an `IServerSideDatasource` that maps `startRow` and `endRow` to `GridQuery`, maps the SSRM sort model, forwards `filterModel`, cancels subscriptions on `destroy()`, and reports `rowData` and `rowCount` through `success` and `fail`.
It imports only Community types, so it can compile before Enterprise is installed.
If `GridStateController` is wired to the same grid, register `EventApiModule` alongside the Server-Side Row Model modules.

When Enterprise is added, register `ServerSideRowModelModule` and the required Enterprise modules for that grid, set `[rowModelType]="'serverSide'"`, and provide the datasource through `[serverSideDatasource]` or `api.setServerSideDatasource()`.
Keep domain API calls in services and reuse the same filter mapper and error handling as the Community controller.
See [grid.md](./grid.md#enterprise-licensing) for dependency, shared runtime, and licence key steps.

## RxJS in widget remotes

Widget remotes avoid `rxResource()` from `@angular/core/rxjs-interop` because its internal Angular chunks are not shared across Module Federation and it throws outside an injection context in the host.
Use `resource()` from `@angular/core` with `firstValueFrom(domainService.listOrders())` for widget-owned async loading, or let `GridInfiniteQueryController` and `GridEditController` subscribe to Observables directly.
Host applications may continue to use `rxResource()`.

## Reference implementation

The grid demo widget demonstrates both data modes: a client-side paginated editable grid and a Community server-paged, server-filtered, server-sorted grid backed by `CoreDemoService.listOrdersPage()`.
See [grid-demo.md](../../../../apps/widgets/core/data-display/grid-demo/docs/grid-demo.md) and [core-demo-service.md](../../../../libs/core-demo-service/docs/core-demo-service.md).
