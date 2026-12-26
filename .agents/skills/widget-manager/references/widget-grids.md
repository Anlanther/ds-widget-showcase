# Widget Grids

Read this when adding or changing a grid in a widget remote.

## Rules

- Read [ADR 0006](../../../../docs/adr/0006-shared-widget-libraries-and-grid-toolkit.md) and `libs/widget-kit/grid/docs/index.md` before adding or changing a grid.
- Widgets own `<ag-grid-angular>` directly: declare column specs and grid options in the widget, render the grid in its template, and opt into shared capabilities from `@widget-kit/grid`.
- Do not wrap AG Grid in a shared grid component or directive.
- Register AG Grid modules per grid with `[modules]` and only the modules that grid uses.
- Do not register a global module bundle or Enterprise modules by default.
- Register `EventApiModule` when using `GridStateController`, `LocaleModule` when binding `dsGridLocaleText`, and `PaginationPageNumbersModule` when using the `pageNumbers` panel.
- Use `resolveGridColumns()` with shared rule packs plus widget-local `columnRules` for column formatting, editors, validators, status badges, tooltips, and action cells.
- Use `applyGridColumnDefinitions()` and `applyGridColumnViewChanges()` for column definition and view edits, and flush `GridStateController` after programmatic changes.
- Use `GridEditController` and `GridInfiniteQueryController` for editing and server-paged grids.
- Keep domain API calls in `libs/<domain>-service` and apply server filters and sorts to the full dataset before slicing.
- Key persisted grid state with `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid`.
- Restore definitions with `restoreGridColumnSpecs()`, pass sanitized state to `[initialState]`, and pass the generic `WidgetStateService` to `GridStateController`.
- Removing the widget from a workspace prunes its snapshots through showcase's `WidgetStateStore`.
- Grid action cells publish through `injectInterop()` and the message catalog, and adapt `GridCellActionEvent` to `host().onAction` when a host notification is needed.
- Use `dsGridTheme` or `createDsGridTheme()`, `refreshGridForDensity()` on density changes, and the themed pagination configuration aligned with `ds-paginator`.
- Keep widget SCSS to grid host sizing with a definite height.
- Enable `enableGridDevValidations()` in development and keep AG Grid console errors and warnings out of tests.
- Widget remotes use `resource()` from `@angular/core` instead of `rxResource()` for async loading state because Module Federation does not share the internal Angular `rxjs-interop` chunks.
- Enterprise modules and the licence key stay opt-in per grid or widget.
- `AG_GRID_LICENSE_KEY` is defined at build time through `createFederationOverrides()` and never committed.
