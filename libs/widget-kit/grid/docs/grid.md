# Grid Toolkit

`@widget-kit/grid` is a composable toolkit for widgets that use AG Grid, not a wrapper component or a general grid directive.
Each widget owns its `<ag-grid-angular>` element, `[modules]` array, column definitions, toolbar, row data or datasource, and host intent mapping.
The toolkit supplies functions, controllers, shared cell components, theme values, and persistent state helpers that a widget composes explicitly.
This keeps AG Grid options and events directly available to widgets while shared behaviour stays consistent across the workspace.
The architecture decision is recorded in [ADR 0004](../../../../docs/adr/0004-shared-widget-libraries-and-toolkits.md).

## Package placement

The library lives in `libs/widget-kit/grid`, builds to `dist/libs/widget-kit/grid`, and is imported through the `@widget-kit/grid` path alias.
It has Nx tags `scope:widgets` and `type:widget-lib`, so it can depend on design system packages, `@interop/interop`, `@shared-state/shared-state`, service libraries, and other widget-kit libraries, but never on showcase or a widget remote.
`@widget-kit/grid` is registered as a shared singleton in `createSharedConfig()` in [shared.ts](../../../../tools/module-federation/shared.ts), along with `ag-grid-angular` and `ag-grid-community`.
`@widget-kit/grid` does not render an `app-widget-frame`; the host renders the frame around remote grid content, and widgets use `app-widget-content` for content layout.

## Per-grid module registration

Register AG Grid modules per grid with `[modules]` and do not register a global bundle in widget code.
Start from the features that grid actually uses.

A typical editable client-side grid registers:

```ts
import {
    CellApiModule,
    CellStyleModule,
    ClientSideRowModelApiModule,
    ClientSideRowModelModule,
    ColumnApiModule,
    DateFilterModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    NumberEditorModule,
    NumberFilterModule,
    PaginationModule,
    PaginationPageNumbersModule,
    RenderApiModule,
    RowApiModule,
    SelectEditorModule,
    TextFilterModule,
    TooltipModule,
} from "ag-grid-community";

const EDITABLE_GRID_MODULES = [
    ClientSideRowModelModule,
    ClientSideRowModelApiModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    PaginationModule,
    PaginationPageNumbersModule,
    TextFilterModule,
    NumberFilterModule,
    DateFilterModule,
    NumberEditorModule,
    SelectEditorModule,
    TooltipModule,
    RenderApiModule,
];
```

A server-paged grid uses the Community Infinite Row Model instead of local filtering and sorting:

```ts
import {
    CellApiModule,
    CellStyleModule,
    ColumnApiModule,
    DateFilterModule,
    EventApiModule,
    GridStateModule,
    InfiniteRowModelModule,
    LocaleModule,
    NumberFilterModule,
    PaginationModule,
    RenderApiModule,
    RowApiModule,
    TextFilterModule,
    TooltipModule,
} from "ag-grid-community";

const SERVER_GRID_MODULES = [
    InfiniteRowModelModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    PaginationModule,
    TextFilterModule,
    NumberFilterModule,
    DateFilterModule,
    TooltipModule,
    RenderApiModule,
];
```

Feature modules missing from `[modules]` make their column or grid options inert.
Keep AG Grid development validations enabled in development so missing modules and invalid page sizes are reported immediately.

Register the modules that shared toolkit features depend on:

- `EventApiModule` when using `GridStateController`, because it listens to `columnResized` events to distinguish user resizes from automatic flex layout changes.
- `LocaleModule` when binding `dsGridLocaleText` or `dsGridPaginationConfig.localeText`, because AG Grid ignores `localeText` and reports error #200 without it.
- `PaginationPageNumbersModule` when using the `pageNumbers` pagination panel from `DS_GRID_PAGINATION_PANELS`.
- `TooltipModule` when using `WkGridTooltip` or column tooltips.

## Toolkit exports

`src/index.ts` exports the following groups:

- Columns: `GridColumnSpec`, `GridColumnRule`, `GridColumnOption`, `GridEditorSpec`, `GridValidatorSpec`, `GridTooltipContent`, `GridTooltipDetail`, `GridTooltipBadge`, `isGridTooltipContent`, `BUILT_IN_GRID_COLUMN_RULES`, `resolveGridColumns`, `validateGridValue`, `validateGridColumnSpecs`, `applyGridColumnViewChanges`, and `applyGridColumnDefinitions`.
- State: `GridStateController`, `gridStateKey`, `gridWidgetStatePrefix`, `PERSISTED_GRID_STATE_KEYS`, `selectPersistedGridState`, `sanitizePersistedGridState`, `buildGridStateSnapshot`, `parseGridStateSnapshot`, `serializeGridColumnSpecs`, `restoreGridColumnSpecs`, and `initialGridStateFromSnapshot`.
- Editing: `GridEditController` and its edit record and bulk record types.
- Data: `GridQuery`, `GridPage`, `GridFilter`, `translateAgGridFilterModel`, `GridInfiniteQueryController`, and `createServerSideDatasource`.
- Cells and overlays: `WkStatusCellRenderer`, `WkBooleanCellRenderer`, `WkActionCellRenderer`, `WkGridTooltip`, `WkGridLoadingOverlay`, `WkGridNoRowsOverlay`, and `WkGridNoMatchingRowsOverlay`.
- Theming and pagination: `dsGridTheme`, `createDsGridTheme`, `refreshGridForDensity`, `DS_GRID_PAGINATION_PAGE_SIZES`, `DS_GRID_PAGINATION_PANELS`, `formatGridPaginationNumber`, `dsGridLocaleText`, and `dsGridPaginationConfig`.
- Development validation: `enableGridDevValidations`.

## Minimal client grid composition

```ts
import { Component, computed, inject, signal } from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import {
    GridStateController,
    dsGridTheme,
    gridStateKey,
    resolveGridColumns,
} from "@widget-kit/grid";
import { injectInterop } from "@interop/interop";
import { WidgetStateService } from "@shared-state/shared-state";
import { WidgetContent } from "@widget-frame/widget-frame";

const SPECS = [
    { id: "reference", header: "Reference", kinds: "text" as const },
    {
        id: "status",
        header: "Status",
        kinds: "status" as const,
        editable: true,
    },
];

@Component({
    selector: "app-orders-grid",
    imports: [AgGridAngular, WidgetContent],
    template: `
        <app-widget-content>
            <ag-grid-angular
                [modules]="modules"
                [theme]="theme"
                [columnDefs]="columnDefs"
                [rowData]="rows()"
                [initialState]="initialState()"
                (stateUpdated)="onStateUpdated($event)"
            />
        </app-widget-content>
    `,
})
export class OrdersGrid {
    protected readonly modules = EDITABLE_GRID_MODULES;
    protected readonly theme = dsGridTheme;
    protected readonly columnDefs = resolveGridColumns(SPECS);
    protected readonly rows = signal([]);
    private readonly widgetState = inject(WidgetStateService);
    private readonly interop = injectInterop({
        appId: "orders",
        workspaceId: "desk",
        widgetId: "orders-1",
    });
    private stateController: GridStateController | undefined;
    protected readonly initialState = computed(() =>
        initialGridStateFromSnapshot(
            this.widgetState.stateFor(
                gridStateKey({
                    appId: "orders",
                    workspaceId: "desk",
                    widgetId: "orders-1",
                    gridId: "orders",
                }),
            ),
        ),
    );
}
```

The example shows the composition shape; a real widget supplies its required inputs, stream or resource loading, editing controller, and action handling as described in the other grid documents.

## Shared widget context and async rules

Grids receive their identity through the widget's `host` input (`appId`, `workspaceId`, `widgetId`) and adapt grid actions to `injectInterop()` and `host().onAction` in the widget.
The toolkit never reads widget inputs or injects `SharedStateService` or `injectInterop()` itself.

Widget remotes use `resource()` from `@angular/core` for Promise-based loading instead of `rxResource()` from `@angular/core/rxjs-interop`.
Module Federation shares `@angular/core` but not the internal chunks imported by `@angular/core/rxjs-interop`, so `rxResource()` inside a remote uses a second copy of Angular's injection-context state and throws in the host.
Host applications may keep using `rxResource()`.
When following a service documentation example that uses `rxResource()`, adapt the widget remote to `resource()` with `firstValueFrom(...)`.

## Enterprise licensing

AG Grid Enterprise is not installed and grids use Community modules only.
The codebase is prepared for later Enterprise adoption without committing a licence key.

When Enterprise is purchased:

1. Install `ag-grid-enterprise@36.3.0` alongside `ag-grid-angular@36.3.0` and `ag-grid-community@36.3.0`.
2. Add `"ag-grid-enterprise": { "singleton": true, "requiredVersion": "36.3.0" }` to `createSharedConfig()` in `tools/module-federation/shared.ts`.
3. Provide `AG_GRID_LICENSE_KEY` through the environment or CI secret; never commit it.
   `createFederationOverrides()` already defines `process.env.AG_GRID_LICENSE_KEY` at build time, and `AG_GRID_LICENSE_KEY` is inlined into the widget bundle.
4. In each widget bootstrap that needs Enterprise features, import `LicenseManager` from `ag-grid-enterprise` and call `LicenseManager.setLicenseKey(process.env.AG_GRID_LICENSE_KEY ?? "")` when the key is non-empty.
5. Import and register only the Enterprise modules each grid needs, alongside its existing Community modules.
6. For server-side grids, replace the Infinite Row Model setup with the Server-Side Row Model and use `createServerSideDatasource()` from `@widget-kit/grid`.

See [grid-data.md](./grid-data.md) for the datasource adapter and [module-federation.md](../../../../apps/showcase/docs/module-federation.md) for shared runtime and environment details.
