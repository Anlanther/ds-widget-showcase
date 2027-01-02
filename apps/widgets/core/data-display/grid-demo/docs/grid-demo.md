# Grid Demo Widget

`apps/widgets/core/data-display/grid-demo` is a showcase widget remote that demonstrates the shared AG Grid toolkit from `@widget-kit/grid`.
It uses AG Grid directly in the widget components rather than a wrapper or directive, with editable and Community server-paged grids plus Finance, HR, Inventory, and Performance examples.
The Finance, HR, Inventory, and Performance examples follow the AG Grid reference demos with AG Grid Enterprise features, design-system theming, design-system controls, token-based cell renderers, and CoreDemoService data.
AG Charts is not used; the Finance and Performance chart substitutes render Highcharts through `@widget-kit/chart`, and sparkline cells use the shared token-based SVG renderer.
Without an `AG_GRID_LICENSE_KEY` the Enterprise examples run with the AG Grid trial watermark and licence console diagnostic.
The widget metadata is defined in [grid-demo.metadata.ts](../src/app/constants/grid-demo.metadata.ts) and exposed as `./Metadata`.
The widget shell is exposed as `./Widget` from `src/widget.ts`, and the standalone preview renders it through `src/remote/remote-shell.ts`.
The shared app catalog seeds the `Orders` app with an `Orders` workspace that places `grid-demo` and `chart-demo`, so the app opens with the grid and chart mounted.

## Layout

```text
apps/widgets/core/data-display/grid-demo/
  playwright.config.ts, tests/grid-demo.helpers.ts, tests/grid-demo-{editable-grid,server-paged-grid,tooltips,examples}.spec.ts
  storybook/grid-demo.stories.ts, storybook/docs/, storybook/mocks/, storybook/tsconfig.json
  src/app/grid-demo.{ts,html,scss}
  src/app/components/grid-demo-{editable,server}-grid/
  src/app/components/grid-demo-{finance,hr,inventory,performance}-grid/
  src/app/components/grid-demo-chart-panel/
  src/app/components/grid-demo-order-{quick-edit,configure,routing}-dialog/
  src/app/components/grid-demo-{contact,price,stock}-cell/
  src/app/state/ (stores, sessions, helpers, mappers)
  src/app/utils/ (finance, HR, inventory, and performance helpers)
  src/app/models/grid-demo.model.ts
  src/app/constants/grid-demo.{constants,grid.constants,metadata,shared.constants,finance.constants,hr.constants,inventory.constants,performance.constants,dialogs.constants}.ts
```

The shell in [grid-demo.ts](../src/app/grid-demo.ts) keeps the single content `host` input, the mode switch toolbar, the Edit mode action with Cancel and Send controls, interop channel and host action adaptation, and renders one grid component inside `app-widget-content`; the host owns the frame and frame actions.
The editable grid presentation ([grid-demo-editable-grid.ts](../src/app/components/grid-demo-editable-grid/grid-demo-editable-grid.ts)) holds the edit bar, validation and save banners, and the editable `<ag-grid-angular>` with its modules, pagination configuration, and theme.
The server grid presentation ([grid-demo-server-grid.ts](../src/app/components/grid-demo-server-grid/grid-demo-server-grid.ts)) holds the query error banner, the Infinite Row Model `<ag-grid-angular>`, and the external `ds-paginator`.
Both children inject the component-provided `GridDemoStore` and `GridDemoGridSession`, listed in `GridDemo`'s `providers` so each placement has isolated state and lifetime, and receive the grid action context as an input.
Grid Demo has a single state domain, so the store and helpers live directly under `src/app/state/`:

- `GridDemoStore` ([grid-demo.store.ts](../src/app/state/grid-demo.store.ts)) owns mode, editable orders `resource()`, `GridEditController`, `GridInfiniteQueryController`, bulk edit drafts, column specs, placement grid keys, and initial grid state; it derives symbol header toggle state from column specs and indexes specs by column id for validation.
- `GridDemoGridSession` ([grid-demo-grid-session.ts](../src/app/state/grid-demo-grid-session.ts)) exposes imperative AG Grid access and delegates to `GridDemoEditableSession` and `GridDemoServerSession`, each binding its grid API and `GridStateController`, row transactions, column definition and visibility application, and density refresh.
- [grid-demo-bulk-edit.ts](../src/app/state/grid-demo-bulk-edit.ts) holds bulk validation and defaults; [grid-demo-columns.ts](../src/app/state/grid-demo-columns.ts) holds editable gating, edit-mode classes, symbol header toggling, and column definition resolution; [grid-demo-state.ts](../src/app/state/grid-demo-state.ts) holds placement grid keys, initial state, and column-spec restoration.
- [order-edit.mapper.ts](../src/app/state/order-edit.mapper.ts) maps edits to `CoreDemoService` updates; [order-query.mapper.ts](../src/app/state/order-query.mapper.ts) translates AG Grid filters, sorts, and pages.
- [grid-demo.grid.constants.ts](../src/app/constants/grid-demo.grid.constants.ts) holds modules, server column definitions, the default column definition, row ID getter, and overlay selector; [grid-demo.model.ts](../src/app/models/grid-demo.model.ts) holds state interfaces and bulk edit plan types.

## Modes and modules

The widget shell switches between editable, server, Finance, HR, Inventory, and Performance examples with a single-select `ds-button-toggle-group` labelled Grid mode, retaining the `grid-demo-mode-editable` and `grid-demo-mode-server` test IDs and adding `grid-demo-mode-finance`, `grid-demo-mode-hr`, `grid-demo-mode-inventory`, and `grid-demo-mode-performance`.
The example selector is horizontally scrollable at narrow widths, and the selected mode remains transient with `editable` as the default.
The shell keeps the Simulate query failure toggle for every mode and forwards it to the active example resource.
Each grid registers only its own AG Grid modules:

- Editable grid: client-side row model and API, column, row and cell APIs, cell styles, event API, grid state, locale, pagination and page numbers, text, number and date filters, number and select editors, tooltips, and render API.
- Server-paged grid: Infinite Row Model, column, row and cell APIs, cell styles, event API, grid state, locale, pagination, text, number and date filters, tooltips, and render API.

`enableGridDevValidations()` runs at module import in development mode so missing modules, invalid page sizes, and other AG Grid diagnostics appear in the console and in test assertions.
`EventApiModule` supports `GridStateController`'s column-resize listener, and `LocaleModule` enables `dsGridLocaleText` labels on the pagination panel.

## Column specs and shared rules

Column specs live in [grid-demo.constants.ts](../src/app/constants/grid-demo.constants.ts) and cover reference, symbol, instrument, side, status, quantity, limit price, created date, and actions.
Status and side columns use options with labels and badge tones.
Status, quantity, and limit price are editable with validators; status and quantity are also bulk editable.
Reference and symbol columns return structured `GridTooltipContent` with title, description, side and status badges, and detail rows; the instrument column uses a plain value tooltip; the created column formats its date through `DateService`.

The widget resolves specs with `resolveGridColumns()`, so built-in rules supply formatters, filters, alignment, status and boolean renderers, and the action cell without repeating per-column setup in the components.
The server grid overrides editable to false and uses the date filter on the created column so the filter model maps to the backend date filter.

## Editing and validation

Clicking Edit enters edit mode and reveals Cancel and Send with a pending count.
Editable status, quantity, and limit price columns show shared editable cell and header classes while editing; Cancel reverts pending changes and Send saves them, both leaving edit mode.
Cell and bulk editing are unavailable outside edit mode, and switching away from the editable grid leaves edit mode.
The edit bar holds the Simulate save failure toggle, bulk column selector, bulk value input, and Apply to loaded rows button while editing, plus always-available column definition and visibility toggles.

Simulate query failure forwards `OrderQueryOptions.simulateFailure` to `CoreDemoService.listOrders()` and `CoreDemoService.listOrdersPage()`, reloading the orders resource in editable mode or refreshing the server query in server mode to show the matching error banner with Retry; clearing it lets Retry recover the current mode.
The editable grid wires `(cellValueChanged)` through `GridDemoGridSession` into `GridDemoStore`, which records single-cell edits in `GridEditController`.
`[invalidEditValueMode]="'block'"` keeps invalid inline edits open with `ag-cell-editing-error` and `aria-invalid="true"`; the inline status editor uses AG Grid's provided select editor from the spec's option values.

Bulk editing targets one selected column and applies only to rows whose value differs; quantity is validated between 1 and 1,000,000 and status against the status values before edits apply.
Save sends collected changes to `CoreDemoService.saveOrders()`:

- Success shows a saved banner, reloads client rows, and refreshes the server query.
- Failure shows the service error, reverts affected rows to committed values, clears pending edits, and sends `HostCommandType.NotificationShow` through `HostCommandService` with an `onAction` notify fallback.

Column definition editing toggles the symbol header between `Symbol` and `Ticker` with `applyGridColumnDefinitions()` and flushes state so the definition persists.
Column visibility editing hides and shows the instrument column with `applyGridColumnViewChanges()` and flushes state.

## Stepper dialogs

The editable grid adds three editable-only action columns before `actions`: `quickEdit` (action `order-quick-edit`), `configure` (action `order-configure`), and `route` (action `order-route`).
`GRID_DEMO_ORDER_COLUMN_SPECS` remains the shared base so the server-paged grid excludes these columns, and `GRID_DEMO_EDITABLE_ORDER_COLUMN_SPECS` appends them for persisted editable specs.
Action buttons route through `GridDemo.onCellAction` to `GridDemoStore.openOrderStepDialog`, which ignores edit mode and stores a cloned order snapshot; action column cells and edit-mode clicks are ignored by the cell click handler.
The editable grid mounts the active dialog under `@if`, and each dialog uses `WkStepperDialog` from `@widget-kit/wizard` with Signal Forms, per-step validation, and footer actions.

- **Quick edit** (`GridDemoOrderQuickEditDialog`): stateless three-step dialog for side, type, status, quantity, and conditional limit price with destructive-change confirmation and `CoreDemoService.saveOrders()`.
- **Configure** (`GridDemoOrderConfigureDialog`): loads configuration, accounts, allocation targets, and employees with `resource()` and `forkJoin`; conditionally renders datepicker and timepicker or inline calendar ranges, a draggable allocation tree, approver autocomplete, and risk slider; saves through `CoreDemoService.saveOrderConfiguration()`.
- **Route** (`GridDemoOrderRoutingDialog`): loads accounts, then an account routing profile, then venue capabilities, then a preview through parameterized `resource()` calls; shows loading, error with Retry, response-driven conditional fields, warnings, and submits through `CoreDemoService.submitOrderRouting()`.
  Successful saves close the dialog, reload the orders resource, refresh the server query, and show the existing success banner; failures keep the dialog open with an error banner and retry.
  The existing Simulate save failure toggle feeds the dialog save options.

## Server paging, sorting, and filtering

The server-paged grid uses `GridInfiniteQueryController` with `CoreDemoService.listOrdersPage()` and a default page size of 5 rows, so the 8-order fixture spans two pages.
AG Grid supplies the active sort and filter models to the datasource; the widget translates them with `translateAgGridFilterModel()` and maps them to typed order filters and sorts.
`CoreDemoService.listOrdersPage()` filters and sorts the full in-memory order set before slicing the requested page, so filtering by a value on page two returns the correct total and rows.
An error banner with Retry appears when a query cannot be translated or the service fails; the Simulate query failure toggle exercises this state and its recovery in the standalone preview.

Navigation uses `ds-paginator` bound to the controller's total, page index, and page size.
Changing page size updates the cache block size and pagination page size, resets the datasource cache, and returns to page 0.
The grid's own pagination panel is suppressed on the server grid and used on the editable grid, where its panel, labels, and styles match `ds-paginator`.

## State persistence and actions

Both grids derive placement-scoped keys with `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid` via `GridDemoStore` and the `host` input signal.
Saved view state and column definitions are read from `WidgetStateService` through `/api/me/widget-state` and passed to AG Grid through `[initialState]` and restored column specs.
The editable and server sessions own their `GridStateController` instances, inject `WidgetStateService`, debounce tracked view changes including column order, and flush synchronously on mode switches and destruction.
Removing the widget from a workspace prunes its widget and grid state through showcase's `WidgetStateStore`.

Action cells use the shared Broadcast action renderer; clicking Broadcast publishes a structured `InteropMessageType.CoreDemo` message with `core.demo.v1` payload containing the row reference through `injectInterop()` and emits a `notify` widget action.
Clicking a non-action cell in either grid executes `HostCommandType.WidgetDialogOpen` through `HostCommandService` to open `chart-demo` in a host-owned dialog with title `Order <reference>`, `orderId`, `reference`, `instrumentId`, and `symbol` in `context`, and a `760` by `560` size.
Action-column clicks and clicks while edit mode is active are ignored; a failed host command surfaces through `host().onAction({ type: "notify", message: result.reason })`.
See [widget-dialogs.md](../../../../../../apps/showcase/docs/widget-dialogs.md).

## Examples

- **Finance** (`grid-demo-finance-grid`): positions from `CoreDemoService.listFinancePositions()`, live price ticks through an RxJS interval, identity and shared sparkline cells, computed P&L and total value, status bar, cell selection, clipboard, Excel export, column and context menus, and a Highcharts chart panel substitute.
- **HR** (`grid-demo-hr-grid`): employees from `CoreDemoService.listEmployees()`, tree data with `getDataPath`, pinned employee group column, shared identity and status cells, local rich-select and date edits, and contact icon links.
- **Inventory** (`grid-demo-inventory-grid`): albums from `CoreDemoService.listInventoryAlbums()`, status toggle filter and quick search, paginated master detail with a nested variant grid, shared multi-action cells for Remove and Hold selling, local incoming edits, and stock/price cells.
- **Performance** (`grid-demo-performance-grid`): generated rows from `CoreDemoService.listPerformanceRows()`, responsive data-size options with large-dataset warning, column groups, shared sparkline and rating cells, row grouping, pivot, side bar, status bar, row numbers, cell selection, clipboard, undo/redo, Excel and CSV export, quick filter, and a Highcharts chart panel substitute.
- Each example loads with `resource()` and `firstValueFrom(...)`, renders full-body `ds-empty-state` loading and error states with Retry, and persists grid view state per placement using `gridStateKey`.
- The Enterprise licence helper in `@widget-kit/grid` reads `AG_GRID_LICENSE_KEY` safely and is called once when the widget module loads.

## Features

- Editable client-side AG Grid with shared column rules, inline validation, bulk edits, and themed built-in pagination.
- Community server-paged AG Grid using the Infinite Row Model with an external `ds-paginator`.
- Edit mode with Cancel and Send actions, pending change counts, save error reversion, and a Simulate save failure toggle.
- Three action columns opening low, medium, and high complexity stepper dialogs built on the shared `@widget-kit/wizard` package with Signal Forms validation, conditional rendering, draggable tree, calendar, datepicker, timepicker, autocomplete, and dependent routing loads.
- Simulate query failure toggles the orders resource and server query failure banners with Retry recovery.
- Column definition and column visibility controls backed by persisted grid state per placement.
- Action cell broadcasts structured interop messages and row clicks open `chart-demo` in a host-owned dialog.
- Full-body `ds-empty-state` loading and error states with the `Grid Demo` loading copy and mode-specific loading, error, and Retry states for the four new examples.
- Shared toolkit contributions used by the examples: multi-action `WkActionCellRenderer`, `WkIdentityCellRenderer`, token-based SVG `WkSparklineCellRenderer`, `WkRatingCellRenderer`, rich select editor support, extended column spec fields, Enterprise licence initialisation, and an enterprise theme part.

## Design system components

| Package                   | Class                   | Selector                 |
| ------------------------- | ----------------------- | ------------------------ |
| `@design-system/ui`       | `DsButton`              | `ds-button`              |
| `@design-system/ui`       | `DsBanner`              | `ds-banner`              |
| `@design-system/ui`       | `DsBannerAction`        | `[dsBannerAction]`       |
| `@design-system/ui`       | `DsEmptyState`          | `ds-empty-state`         |
| `@design-system/ui`       | `DsDesignSystemService` | service                  |
| `@design-system/forms`    | `DsAutocomplete`        | `ds-autocomplete`        |
| `@design-system/forms`    | `DsButtonToggleGroup`   | `ds-button-toggle-group` |
| `@design-system/forms`    | `DsCheckbox`            | `ds-checkbox`            |
| `@design-system/forms`    | `DsInput`               | `ds-input`               |
| `@design-system/forms`    | `DsRadioGroup`          | `ds-radio-group`         |
| `@design-system/forms`    | `DsSelect`              | `ds-select`              |
| `@design-system/forms`    | `DsSlider`              | `ds-slider`              |
| `@design-system/forms`    | `DsToggle`              | `ds-toggle`              |
| `@design-system/layout`   | `DsStack`               | `ds-stack`               |
| `@design-system/overlays` | `DsDialog`              | `ds-dialog`              |
| `@design-system/pickers`  | `DsCalendar`            | `ds-calendar`            |
| `@design-system/pickers`  | `DsDatepicker`          | `ds-datepicker`          |
| `@design-system/pickers`  | `DsTimepicker`          | `ds-timepicker`          |
| `@design-system/tree`     | `DsTree`                | `ds-tree`                |
| `@design-system/data`     | `DsPaginator`           | `ds-paginator`           |
| `@design-system/ui`       | `DsDefinitionItem`      | `[dsDefinitionItem]`     |
| `@design-system/ui`       | `DsDefinitionList`      | `ds-definition-list`     |
| `@design-system/ui`       | `DsSpinner`             | `ds-spinner`             |
| `@design-system/ui`       | `DsIcon`                | `ds-icon`                |
| `@design-system/ui`       | `DsMediaQueryService`   | service                  |

## Custom components

| Component                                                                                 | Path                                                                          | Purpose                                                                                                           |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `GridDemo`                                                                                | `src/app/grid-demo.ts`                                                        | Widget shell with mode toolbar, edit actions, loading and error states, interop adaptation, and grid composition. |
| `GridDemoEditableGrid`                                                                    | `src/app/components/grid-demo-editable-grid/grid-demo-editable-grid.ts`       | Editable client-side grid presentation with edit bar, banners, pagination, and AG Grid bindings.                  |
| `GridDemoOrderQuickEditDialog`                                                            | `src/app/components/grid-demo-order-quick-edit-dialog/`                       | Stepper dialog for stateless order edits with conditional pricing and review validation.                          |
| `GridDemoOrderConfigureDialog`                                                            | `src/app/components/grid-demo-order-configure-dialog/`                        | Stepper dialog for order schedule, allocation tree, approver, and risk configuration.                             |
| `GridDemoOrderRoutingDialog`                                                              | `src/app/components/grid-demo-order-routing-dialog/`                          | Stepper dialog for dependent account, venue, schedule, and preview routing flow.                                  |
| `WkStepperDialog`                                                                         | `libs/widget-kit/wizard/src/lib/stepper-dialog/wk-stepper-dialog.ts`          | Shared stepper dialog shell with validation-gated navigation and footer actions.                                  |
| `WkStepperFlow`                                                                           | `libs/widget-kit/wizard/src/lib/stepper-flow/wk-stepper-flow.ts`              | Shared signal-based stepper navigation and validation controller.                                                 |
| `GridDemoServerGrid`                                                                      | `src/app/components/grid-demo-server-grid/grid-demo-server-grid.ts`           | Infinite-row server grid presentation with query error banner and external paginator.                             |
| `GridDemoFinanceGrid`                                                                     | `src/app/components/grid-demo-finance-grid/grid-demo-finance-grid.ts`         | Finance positions example with live updates, sparkline, status bar, and chart panel.                              |
| `GridDemoHrGrid`                                                                          | `src/app/components/grid-demo-hr-grid/grid-demo-hr-grid.ts`                   | HR tree data example with identity cells, local editing, and contact links.                                       |
| `GridDemoInventoryGrid, GridDemoInventoryDetailGrid`                                      | `src/app/components/grid-demo-inventory-grid/`                                | Inventory example with filters, master detail, actions, and pagination.                                           |
| `GridDemoPerformanceGrid`                                                                 | `src/app/components/grid-demo-performance-grid/grid-demo-performance-grid.ts` | Performance example with generated data, column groups, Enterprise panels, and chart panel.                       |
| `GridDemoChartPanel`                                                                      | `src/app/components/grid-demo-chart-panel/grid-demo-chart-panel.ts`           | Highcharts chart panel used by Finance and Performance.                                                           |
| `GridDemoContactCell`                                                                     | `src/app/components/grid-demo-contact-cell/grid-demo-contact-cell.ts`         | Widget-local contact link cell renderer.                                                                          |
| `GridDemoPriceCell`                                                                       | `src/app/components/grid-demo-price-cell/grid-demo-price-cell.ts`             | Widget-local price change cell renderer.                                                                          |
| `GridDemoStockCell`                                                                       | `src/app/components/grid-demo-stock-cell/grid-demo-stock-cell.ts`             | Widget-local stock/variant cell renderer.                                                                         |
| `GridDemoFinanceStore, GridDemoHrStore, GridDemoInventoryStore, GridDemoPerformanceStore` | `src/app/state/grid-demo-*.store.ts`                                          | Component-provided example stores, resources, filters, and grid keys.                                             |
| `GridDemoStore`                                                                           | `src/app/state/grid-demo.store.ts`                                            | Component-provided store for mode, orders resource, controllers, column specs, and placement state.               |
| `GridDemoGridSession`                                                                     | `src/app/state/grid-demo-grid-session.ts`                                     | Imperative AG Grid session delegating to the editable and server sessions.                                        |
| `GridDemoEditableSession`                                                                 | `src/app/state/grid-demo-editable-session.ts`                                 | Editable grid API binding, row transactions, column changes, and state persistence.                               |
| `GridDemoServerSession`                                                                   | `src/app/state/grid-demo-server-session.ts`                                   | Server grid API binding, state persistence, and density refresh.                                                  |
| `WkGridLoadingOverlay`, `WkGridNoRowsOverlay`, `WkGridNoMatchingRowsOverlay`              | `libs/widget-kit/grid/src/lib/cells/grid-overlays.ts`                         | Shared AG Grid overlay components.                                                                                |
| `WkGridTooltip`                                                                           | `libs/widget-kit/grid/src/lib/cells/grid-tooltip.ts`                          | Shared AG Grid tooltip component.                                                                                 |
| `WkStatusCellRenderer`, `WkBooleanCellRenderer`, `WkActionCellRenderer`                   | `libs/widget-kit/grid/src/lib/cells`                                          | Shared AG Grid cell renderers applied by column rules; action cells support one or more actions.                  |
| `WkIdentityCellRenderer`, `WkSparklineCellRenderer`, `WkRatingCellRenderer`               | `libs/widget-kit/grid/src/lib/cells/data-cells.ts`                            | Shared identity, token-based SVG sparkline, and rating cell renderers.                                            |
| `initializeGridEnterpriseLicense`                                                         | `libs/widget-kit/grid/src/lib/dev/grid-license.ts`                            | Safe Enterprise licence initialisation from the build-time secret.                                                |

## Storybook

Widget Storybook files under [storybook](../storybook/) render the real `GridDemo` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation into content-only `features.docs.ts`, `design-system-components.docs.ts`, `custom-components.docs.ts`, `host-contract.docs.ts`, and `story-guide.docs.ts` files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`, which derives the What it is section from widget metadata.
[storybook/mocks](../storybook/mocks/index.ts) splits story args and presets, spies, fixture orders from `createMockDemoOrders()`, deferred and failing `CoreDemoService` providers, and play helpers built on the shared `@workspace/storybook` interaction helpers into concept files re-exported through `index.ts`.
[grid-demo.stories.ts](../storybook/grid-demo.stories.ts) registers `Widgets/Core/Data Display/Grid Demo` with global autodocs and `ResizableWidgetFrame`, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `LoadingAction`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, `ContentError`, and `ActionError` stories.
`ResizableWidgetFrame` adds pixel `frameWidth`/`frameHeight` controls, a drag-resize handle, independent `cols`/`rows` header-size controls, and frame chrome controls for inspecting header, toolbar, and grid-scroll behavior.
Host intents appear in the Actions panel through the mock `onAction` spy.
Stories import the widget directly with no backend or Module Federation runtime; root services run in memory and widget state stays session-only.
Run `npx nx run design-system:storybook`; see [storybook.md](../../../../../../docs/storybook.md) for shared catalog, docs addon, and validation conventions.

## Tests

Widget-local Playwright coverage runs with `npx nx run widgets-grid-demo:e2e`; its [playwright.config.ts](../playwright.config.ts) starts only the local widget gateway and Grid Demo dev server and targets the standalone preview through the gateway.
[grid-demo.helpers.ts](../tests/grid-demo.helpers.ts) holds AG Grid row, cell, and header locators, Grid Demo control locators, the server-mode paginator, and the Grid Demo readiness locator; preview loading and browser diagnostics use shared helpers from `@testing-utils/testing-utils`.
Follow the direct Playwright widget pattern in [testing.md](../../../../../../docs/testing.md): a fresh page per test and state created through widget controls.
Coverage:

- [Editable grid](../tests/grid-demo-editable-grid.spec.ts): pagination labels, symbol header and instrument visibility toggles, edit mode activation and highlighting, invalid inline quantity blocking, Cancel revert, inline status options, bulk quantity and status validation, bulk apply and save, simulated save failure revert, and orders load error recovery via Retry.
- [Server-paged grid](../tests/grid-demo-server-paged-grid.spec.ts): paging, full-dataset sorting, filtering and clearing a filter, page-size change, and query error recovery via Retry.
- [Tooltips](../tests/grid-demo-tooltips.spec.ts): plain and structured tooltip content on both grids, and empty AG Grid console diagnostics.
- [Examples](../tests/grid-demo-examples.spec.ts): Finance loading, chart panel, and error recovery; HR tree rendering; Inventory status and search filtering with row removal; Performance loading, quick filtering, and chart panel. The widget-local diagnostics helper allows only the exact Enterprise trial licence console lines while all other AG Grid errors and warnings fail.

Showcase E2E in [tests/grid-demo.spec.ts](../../../../../../tests/widgets/grid-demo.spec.ts) (`npx playwright test tests/widgets/grid-demo.spec.ts`) covers the seeded `core-dashboard` app, two placements with column visibility and header edits, per-placement isolation, widget-state payload without pagination, reload restoration, action broadcast, widget removal and state pruning, and Widget dialogs in [tests/shell/widget-dialogs.spec.ts](../../../../../../tests/shell/widget-dialogs.spec.ts): cell-click trigger, ignored action and edit-mode clicks, dialog heading, context consumed by `chart-demo`, resize and maximize, and transient state pruning.
