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
  Column specs support `valueGetter`, `valueParser`, `cellClassRules`, group and pivot flags, aggregation, row drag, column group visibility, `actions` for multiple action-cell buttons, and the `richSelect` editor kind.
- State: `GridStateController`, `gridStateKey`, `gridWidgetStatePrefix`, `PERSISTED_GRID_STATE_KEYS`, `selectPersistedGridState`, `sanitizePersistedGridState`, `buildGridStateSnapshot`, `parseGridStateSnapshot`, `serializeGridColumnSpecs`, `restoreGridColumnSpecs`, and `initialGridStateFromSnapshot`.
- Editing: `GridEditController` and its edit record and bulk record types.
- Data: `GridQuery`, `GridPage`, `GridFilter`, `translateAgGridFilterModel`, `GridInfiniteQueryController`, and `createServerSideDatasource`.
- Cells and overlays: `WkStatusCellRenderer`, `WkBooleanCellRenderer`, `WkActionCellRenderer` (single or multiple actions), `WkIdentityCellRenderer`, `WkSparklineCellRenderer`, `WkRatingCellRenderer`, `WkGridTooltip`, `WkGridLoadingOverlay`, `WkGridNoRowsOverlay`, and `WkGridNoMatchingRowsOverlay`.
- Licence initialisation: `initializeGridEnterpriseLicense()` from `libs/widget-kit/grid/src/lib/dev/grid-license.ts`.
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

`ag-grid-enterprise@36.3.0` is installed and registered as a shared singleton in `createSharedConfig()`.
AG Charts is not used by this workspace: do not import, register, or bundle `ag-charts-*`, `IntegratedChartsModule`, or `SparklinesModule`.
Without an `AG_GRID_LICENSE_KEY` the Enterprise grids run in trial mode with a watermark and the standard licence console diagnostic; tests allow only that exact diagnostic and fail on all other AG Grid errors and warnings.

When a licence key is available:

1. Provide `AG_GRID_LICENSE_KEY` through the environment or CI secret; never commit it.
2. `createFederationOverrides()` defines `process.env.AG_GRID_LICENSE_KEY` at build time and inlines it into the widget bundle.
3. Call `initializeGridEnterpriseLicense()` once when the widget module loads; it safely reads the key and calls `LicenseManager.setLicenseKey` from `ag-grid-enterprise` only when the key is non-empty.
4. Import and register only the Enterprise modules each grid needs, alongside its existing Community modules.
5. For server-side grids, replace the Infinite Row Model setup with the Server-Side Row Model and use `createServerSideDatasource()` from `@widget-kit/grid`.

`ag-grid-enterprise` declares AG Charts packages as optional dependencies; they may appear in the install tree but must never be imported or bundled.

See [grid-data.md](./grid-data.md) for the datasource adapter and [module-federation.md](../../../../apps/showcase/docs/module-federation.md) for shared runtime and environment details.
