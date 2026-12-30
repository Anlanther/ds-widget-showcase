# Core Grid Widget

`apps/widgets/core/data-display/core-grid` is a showcase widget remote that demonstrates the shared AG Grid toolkit from `@widget-kit/grid`.
It uses AG Grid directly in the widget components rather than a wrapper or directive, with one editable client-side grid and one Community server-paged grid.
The widget metadata is defined in [core-grid.metadata.ts](../src/app/constants/core-grid.metadata.ts) and exposed as `./Metadata`.
The widget shell is exposed as `./Widget` from `src/widget.ts`, and the standalone preview renders it through `src/remote/remote-shell.ts`.
The shared app catalog seeds the `Orders` app with an `Orders` workspace that automatically places `core-grid` and `core-chart`, so the app opens with the grid and chart mounted.

## Layout

```text
apps/widgets/core/data-display/core-grid/
  playwright.config.ts
  tests/core-grid.helpers.ts
  tests/core-grid.spec.ts
  storybook/
    core-grid.stories.ts
    core-grid.mocks.ts
    tsconfig.json
  src/app/
    core-grid.{ts,html,scss}
    components/core-grid-editable-grid/core-grid-editable-grid.{ts,html,scss}
    components/core-grid-server-grid/core-grid-server-grid.{ts,html,scss}
    state/core-grid.store.ts
    state/core-grid-grid-session.ts
    state/core-grid-bulk-edit.ts
    state/core-grid-columns.ts
    state/order-edit.mapper.ts
    state/order-query.mapper.ts
    models/core-grid.model.ts
    constants/core-grid.constants.ts
    constants/core-grid.grid.constants.ts
    constants/core-grid.metadata.ts
```

The widget content in [core-grid.ts](../src/app/core-grid.ts) keeps the single content `host` input, mode switch toolbar, Edit mode action with Cancel and Send controls, interop channel and host action adaptation, and renders one grid component at a time inside `app-widget-content`; the host owns the frame and frame actions.
The editable grid presentation lives in [core-grid-editable-grid.ts](../src/app/components/core-grid-editable-grid/core-grid-editable-grid.ts): the edit bar, validation and save banners, and the editable `<ag-grid-angular>` with its modules, pagination configuration, and theme.
The server grid presentation lives in [core-grid-server-grid.ts](../src/app/components/core-grid-server-grid/core-grid-server-grid.ts): the query error banner, the Infinite Row Model `<ag-grid-angular>`, and the external `ds-paginator`.
Both child components inject the component-provided `CoreGridStore` and `CoreGridGridSession`, which are listed in `CoreGrid`'s `providers` array so each widget placement gets its own isolated state and lifetime, and they receive the grid action context as an input.
Substantial widget-local state lives in the component-provided [CoreGridStore](../src/app/state/core-grid.store.ts).
Core Grid has a single state domain, so the store and its state helpers live directly under `src/app/state/` without a nested domain folder.
`CoreGridStore` owns the mode, editable orders `resource()`, `GridEditController`, `GridInfiniteQueryController`, bulk edit drafts, column specs and placement grid keys, and initial grid state.
It derives the symbol header toggle state from the current column specs instead of keeping a duplicate signal and indexes specs by column id for validation.
Imperative AG Grid access lives in the component-provided [CoreGridGridSession](../src/app/state/core-grid-grid-session.ts), which binds the grid APIs, `GridStateController` instances, row transactions, column definition and visibility application, and density refresh.
Pure bulk edit validation and default values live in [core-grid-bulk-edit.ts](../src/app/state/core-grid-bulk-edit.ts).
Editable column gating, edit-mode highlight classes, symbol header toggling, and column definition resolution live in [core-grid-columns.ts](../src/app/state/core-grid-columns.ts).
Grid edit changes map to `OrderService` updates in [order-edit.mapper.ts](../src/app/state/order-edit.mapper.ts), and AG Grid filter, sort, and page query translation lives in [order-query.mapper.ts](../src/app/state/order-query.mapper.ts).
Per-grid AG Grid modules, server column definitions, the default column definition, row ID getter, and overlay selector live in [core-grid.grid.constants.ts](../src/app/constants/core-grid.grid.constants.ts).
Grid ids, order status values and options, order column specs, column ids, and bulk column options live in [core-grid.constants.ts](../src/app/constants/core-grid.constants.ts).
Widget state interfaces and bulk edit plan types live in [core-grid.model.ts](../src/app/models/core-grid.model.ts).

## Modes and modules

The widget shell switches between the two grid presentations with a single-select `ds-button-toggle-group` labelled Grid mode, with Editable grid and Server-paged grid options that retain the `core-grid-mode-editable` and `core-grid-mode-server` test IDs.
Each grid registers only its own AG Grid modules:

- Editable grid: client-side row model and API, column, row and cell APIs, cell styles, event API, grid state, locale, pagination and page numbers, text, number and date filters, number and select editors, tooltips, and render API.
- Server-paged grid: Infinite Row Model, column, row and cell APIs, cell styles, event API, grid state, locale, pagination, text, number and date filters, tooltips, and render API.

`enableGridDevValidations()` runs at module import in development mode so missing modules, invalid page sizes, and other AG Grid diagnostics appear in the console and in the test assertions.
`EventApiModule` supports `GridStateController`'s column-resize listener, and `LocaleModule` enables `dsGridLocaleText` labels on the pagination panel.

## Column specs and shared rules

Column specs live in [core-grid.constants.ts](../src/app/constants/core-grid.constants.ts).
They cover reference, symbol, instrument, side, status, quantity, limit price, created date, and actions.
Status and side columns use options with labels and badge tones.
Status, quantity, and limit price are editable with validators; status and quantity are also bulk editable.
Reference and symbol columns return structured `GridTooltipContent` with title, description, side and status badges, and detail rows; the instrument column uses a plain value tooltip; the created column formats its date through `DateService`.

The widget resolves specs with `resolveGridColumns()`, so built-in rules supply formatters, filters, alignment, status and boolean renderers, and the action cell without repeating per-column setup in the components.
The server grid overrides editable to false and uses the date filter on the created column so the filter model maps to the backend date filter.

## Editing and validation

The widget shell toolbar provides the Edit action in addition to the mode switch and a Simulate query failure toggle.
Clicking Edit switches the editable grid into edit mode, reveals Cancel and Send with a pending count, and highlights editable status, quantity, and limit price columns through shared editable cell and header classes.
Cancel reverts pending changes and leaves edit mode; Send saves pending changes and leaves edit mode on success.
Cell editing and bulk editing are unavailable outside edit mode, and switching away from the editable grid leaves edit mode.
The editable grid edit bar provides the Simulate save failure toggle, bulk column selector, bulk value input and Apply to loaded rows button while editing, plus the always-available column definition and visibility toggles.
The Simulate query failure toggle forwards `OrderQueryOptions.simulateFailure` to `OrderService.listOrders()` and `OrderService.listOrdersPage()`.
Enabling it in editable mode reloads the orders resource and shows the orders error banner with Retry; enabling it in server mode refreshes the server query and shows the server query error banner with Retry.
Clearing the toggle stops new queries from failing so Retry recovers the current mode.
The editable grid wires `(cellValueChanged)` through `CoreGridGridSession` into `CoreGridStore`, which records single-cell edits in `GridEditController`.
`[invalidEditValueMode]="'block'"` keeps invalid inline edits open with `ag-cell-editing-error` and `aria-invalid="true"`.
The inline status editor uses AG Grid's provided select editor from the spec's option values.

Bulk editing targets one selected column and applies only to rows whose value differs.
Quantity input is validated between 1 and 1,000,000, and status input is validated against the status values before edits are applied.
Save sends the collected changes to `OrderService.saveOrders()`:

- On success the widget shows a saved banner, reloads client rows, and refreshes the server query.
- On failure the controller shows the service error, reverts affected rows to their committed values, clears pending edits, and notifies the host through `HostCommandService` with an `onAction` fallback.

Column definition editing toggles the symbol column header between `Symbol` and `Ticker` using `applyGridColumnDefinitions()` and flushes state so the edited definition persists.
Column visibility editing hides and shows the instrument column through `applyGridColumnViewChanges()` and flushes state.

## Server paging, sorting, and filtering

The server-paged grid uses `GridInfiniteQueryController` with `OrderService.listOrdersPage()`.
Page size defaults to 5 rows so the 8-order fixture spans two pages.
AG Grid supplies the active sort and filter models to the datasource; the widget translates them with `translateAgGridFilterModel()` and maps them to typed order filters and sorts.
`OrderService.listOrdersPage()` filters and sorts the full in-memory order set before slicing the requested page, so filtering by a value on page two returns the correct total and rows.
An error banner with Retry appears when a query cannot be translated or the service fails; the Simulate query failure toggle lets the standalone preview exercise this state and its Retry recovery.

Navigation uses `ds-paginator` bound to the controller's total, page index, and page size.
Changing page size updates the cache block size and pagination page size, resets the datasource cache, and returns to page 0.
The grid's own pagination panel is suppressed on the server grid and used on the editable grid, where its panel, labels, and styles match `ds-paginator`.

## State persistence and actions

Both grids create placement-scoped keys with `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid` in `CoreGridStore` from the `host` input signal.
Saved view state and persisted column definitions are read from the generic `WidgetStateService` through `/api/me/widget-state` and passed to AG Grid through `[initialState]` and restored column specs.
`CoreGridGridSession` owns the `GridStateController` instances, injects `WidgetStateService`, persists tracked view changes including column order with debounce, and flushes synchronously on mode switches and destruction.
Removing the widget from a workspace prunes its widget and grid state through showcase's `WidgetStateStore`.

Action cells use the shared Broadcast button renderer.
Clicking Broadcast publishes an `InteropMessageType.Info` message through `injectInterop()` with the row reference and emits a `notify` widget action.

Clicking a non-action cell in the editable or server-paged grid executes `HostCommandType.WidgetDialogOpen` through `HostCommandService` to open `core-chart` in a host-owned dialog.
The payload sets the dialog title to `Order <reference>`, passes `orderId`, `reference`, `instrumentId`, and `symbol` identifiers in `context`, and requests a `760` by `560` dialog.
Action-column clicks and clicks while edit mode is active are ignored so inline editing and action cells keep working.
A failed host command surfaces through `host().onAction({ type: "notify", message: result.reason })`.
The dialog behavior lives in [widget-dialogs.md](../../../../../../apps/showcase/docs/widget-dialogs.md).

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `CoreGrid` with `WidgetStoryHost` from `@workspace/storybook`.
[core-grid.mocks.ts](../storybook/core-grid.mocks.ts) owns CoreGrid story args, frame presets, and the `core-grid.host.onAction` Actions spy.
[core-grid.stories.ts](../storybook/core-grid.stories.ts) surfaces the widget under `Widgets/Core/Data Display/Core Grid` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, and `MobileViewport` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so header wrapping, toolbar wrapping, and internal grid scrolling can be inspected at different frame sizes.
Host intents emitted by the grid appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory and widget state stays session-only.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Tests

Widget-local Playwright coverage lives in [tests/core-grid.spec.ts](../tests/core-grid.spec.ts) and runs with `npx nx run widgets-core-grid:e2e`.
Its [playwright.config.ts](../playwright.config.ts) starts only the local widget gateway and the Core Grid dev server and targets the standalone preview through the gateway.
Preview loading and browser diagnostics collection use the shared helpers from `@testing-utils/testing-utils`; AG Grid row, cell, and header locators plus the Core Grid readiness locator live in the local helper [tests/core-grid.helpers.ts](../tests/core-grid.helpers.ts).
The direct Playwright widget pattern is documented in [testing.md](../../../../../../docs/testing.md).
Every test uses a fresh page and creates state through widget controls, following the direct Playwright widget test pattern.
The suite splits the editable grid behaviour into independent, behaviour-focused tests:

- Editable grid: pagination range labels, symbol header and instrument visibility toggles, edit mode activation with editable cell and header highlighting, invalid inline quantity blocking, Cancel reverting pending inline edits, inline status editor options, bulk quantity and status validation, bulk edit apply and successful save, simulated save failure revert, and orders load error recovery through Retry.
- Server-paged grid: page navigation, sorting across the full dataset, filtering a row from page two and clearing the filter, changing page size, and server query error recovery through Retry.
- Tooltips: plain and structured editable tooltip content with the design-system tooltip surface, structured server-paged tooltip parity, and empty AG Grid console and page diagnostics.

Showcase E2E coverage lives in [tests/core-grid.spec.ts](../../../../../../tests/widgets/core-grid.spec.ts) and runs with `npx playwright test tests/widgets/core-grid.spec.ts`:

- Orders app test verifies the seeded catalog app opens with a Core Grid placement.
- Host test covers adding two Core Grid placements, column visibility and header definition edits, per-placement isolation, backend widget-state payload without pagination, reload restoration, action broadcast to the message logger, widget removal, and widget state pruning.
- Widget dialog coverage in [tests/shell/widget-dialogs.spec.ts](../../../../../../tests/shell/widget-dialogs.spec.ts) verifies the cell-click trigger, ignored action and edit-mode clicks, dialog heading, context consumption by `core-chart`, resize and maximize behavior, and transient state pruning.
