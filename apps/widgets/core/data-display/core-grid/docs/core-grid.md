# Core Grid Widget

`apps/widgets/core/data-display/core-grid` is a showcase widget remote that demonstrates the shared AG Grid toolkit from `@widget-kit/grid`.
It uses AG Grid directly in the widget components rather than a wrapper or directive, with one editable client-side grid and one Community server-paged grid.
The widget metadata is defined in [core-grid.metadata.ts](../src/app/constants/core-grid.metadata.ts) and exposed as `./Metadata`.
The widget shell is exposed as `./Widget` from `src/widget.ts`, and the standalone preview renders it through `src/remote/remote-shell.ts`.
The shared app catalog seeds the `Orders` app with an `Orders` workspace that places `core-grid` and `core-chart`, so the app opens with the grid and chart mounted.

## Layout

```text
apps/widgets/core/data-display/core-grid/
  playwright.config.ts, tests/core-grid.{helpers,spec}.ts
  storybook/core-grid.stories.ts, storybook/docs/, storybook/mocks/, storybook/tsconfig.json
  src/app/core-grid.{ts,html,scss}
  src/app/components/core-grid-{editable,server}-grid/
  src/app/state/ (store, sessions, helpers, mappers)
  src/app/models/core-grid.model.ts
  src/app/constants/core-grid.{constants,grid.constants,metadata}.ts
```

The shell in [core-grid.ts](../src/app/core-grid.ts) keeps the single content `host` input, the mode switch toolbar, the Edit mode action with Cancel and Send controls, interop channel and host action adaptation, and renders one grid component inside `app-widget-content`; the host owns the frame and frame actions.
The editable grid presentation ([core-grid-editable-grid.ts](../src/app/components/core-grid-editable-grid/core-grid-editable-grid.ts)) holds the edit bar, validation and save banners, and the editable `<ag-grid-angular>` with its modules, pagination configuration, and theme.
The server grid presentation ([core-grid-server-grid.ts](../src/app/components/core-grid-server-grid/core-grid-server-grid.ts)) holds the query error banner, the Infinite Row Model `<ag-grid-angular>`, and the external `ds-paginator`.
Both children inject the component-provided `CoreGridStore` and `CoreGridGridSession`, listed in `CoreGrid`'s `providers` so each placement has isolated state and lifetime, and receive the grid action context as an input.
Core Grid has a single state domain, so the store and helpers live directly under `src/app/state/`:

- `CoreGridStore` ([core-grid.store.ts](../src/app/state/core-grid.store.ts)) owns mode, editable orders `resource()`, `GridEditController`, `GridInfiniteQueryController`, bulk edit drafts, column specs, placement grid keys, and initial grid state; it derives symbol header toggle state from column specs and indexes specs by column id for validation.
- `CoreGridGridSession` ([core-grid-grid-session.ts](../src/app/state/core-grid-grid-session.ts)) exposes imperative AG Grid access and delegates to `CoreGridEditableSession` and `CoreGridServerSession`, each binding its grid API and `GridStateController`, row transactions, column definition and visibility application, and density refresh.
- [core-grid-bulk-edit.ts](../src/app/state/core-grid-bulk-edit.ts) holds bulk validation and defaults; [core-grid-columns.ts](../src/app/state/core-grid-columns.ts) holds editable gating, edit-mode classes, symbol header toggling, and column definition resolution; [core-grid-state.ts](../src/app/state/core-grid-state.ts) holds placement grid keys, initial state, and column-spec restoration.
- [order-edit.mapper.ts](../src/app/state/order-edit.mapper.ts) maps edits to `CoreDemoService` updates; [order-query.mapper.ts](../src/app/state/order-query.mapper.ts) translates AG Grid filters, sorts, and pages.
- [core-grid.grid.constants.ts](../src/app/constants/core-grid.grid.constants.ts) holds modules, server column definitions, the default column definition, row ID getter, and overlay selector; [core-grid.model.ts](../src/app/models/core-grid.model.ts) holds state interfaces and bulk edit plan types.

## Modes and modules

The widget shell switches between the two grid presentations with a single-select `ds-button-toggle-group` labelled Grid mode, with Editable grid and Server-paged grid options that retain the `core-grid-mode-editable` and `core-grid-mode-server` test IDs.
Each grid registers only its own AG Grid modules:

- Editable grid: client-side row model and API, column, row and cell APIs, cell styles, event API, grid state, locale, pagination and page numbers, text, number and date filters, number and select editors, tooltips, and render API.
- Server-paged grid: Infinite Row Model, column, row and cell APIs, cell styles, event API, grid state, locale, pagination, text, number and date filters, tooltips, and render API.

`enableGridDevValidations()` runs at module import in development mode so missing modules, invalid page sizes, and other AG Grid diagnostics appear in the console and in test assertions.
`EventApiModule` supports `GridStateController`'s column-resize listener, and `LocaleModule` enables `dsGridLocaleText` labels on the pagination panel.

## Column specs and shared rules

Column specs live in [core-grid.constants.ts](../src/app/constants/core-grid.constants.ts) and cover reference, symbol, instrument, side, status, quantity, limit price, created date, and actions.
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
The editable grid wires `(cellValueChanged)` through `CoreGridGridSession` into `CoreGridStore`, which records single-cell edits in `GridEditController`.
`[invalidEditValueMode]="'block'"` keeps invalid inline edits open with `ag-cell-editing-error` and `aria-invalid="true"`; the inline status editor uses AG Grid's provided select editor from the spec's option values.

Bulk editing targets one selected column and applies only to rows whose value differs; quantity is validated between 1 and 1,000,000 and status against the status values before edits apply.
Save sends collected changes to `CoreDemoService.saveOrders()`:

- Success shows a saved banner, reloads client rows, and refreshes the server query.
- Failure shows the service error, reverts affected rows to committed values, clears pending edits, and sends `HostCommandType.NotificationShow` through `HostCommandService` with an `onAction` notify fallback.

Column definition editing toggles the symbol header between `Symbol` and `Ticker` with `applyGridColumnDefinitions()` and flushes state so the definition persists.
Column visibility editing hides and shows the instrument column with `applyGridColumnViewChanges()` and flushes state.

## Server paging, sorting, and filtering

The server-paged grid uses `GridInfiniteQueryController` with `CoreDemoService.listOrdersPage()` and a default page size of 5 rows, so the 8-order fixture spans two pages.
AG Grid supplies the active sort and filter models to the datasource; the widget translates them with `translateAgGridFilterModel()` and maps them to typed order filters and sorts.
`CoreDemoService.listOrdersPage()` filters and sorts the full in-memory order set before slicing the requested page, so filtering by a value on page two returns the correct total and rows.
An error banner with Retry appears when a query cannot be translated or the service fails; the Simulate query failure toggle exercises this state and its recovery in the standalone preview.

Navigation uses `ds-paginator` bound to the controller's total, page index, and page size.
Changing page size updates the cache block size and pagination page size, resets the datasource cache, and returns to page 0.
The grid's own pagination panel is suppressed on the server grid and used on the editable grid, where its panel, labels, and styles match `ds-paginator`.

## State persistence and actions

Both grids derive placement-scoped keys with `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid` via `CoreGridStore` and the `host` input signal.
Saved view state and column definitions are read from `WidgetStateService` through `/api/me/widget-state` and passed to AG Grid through `[initialState]` and restored column specs.
The editable and server sessions own their `GridStateController` instances, inject `WidgetStateService`, debounce tracked view changes including column order, and flush synchronously on mode switches and destruction.
Removing the widget from a workspace prunes its widget and grid state through showcase's `WidgetStateStore`.

Action cells use the shared Broadcast action renderer; clicking Broadcast publishes a structured `InteropMessageType.CoreDemo` message with `core.demo.v1` payload containing the row reference through `injectInterop()` and emits a `notify` widget action.
Clicking a non-action cell in either grid executes `HostCommandType.WidgetDialogOpen` through `HostCommandService` to open `core-chart` in a host-owned dialog with title `Order <reference>`, `orderId`, `reference`, `instrumentId`, and `symbol` in `context`, and a `760` by `560` size.
Action-column clicks and clicks while edit mode is active are ignored; a failed host command surfaces through `host().onAction({ type: "notify", message: result.reason })`.
See [widget-dialogs.md](../../../../../../apps/showcase/docs/widget-dialogs.md).

## Features

- Editable client-side AG Grid with shared column rules, inline validation, bulk edits, and themed built-in pagination.
- Community server-paged AG Grid using the Infinite Row Model with an external `ds-paginator`.
- Edit mode with Cancel and Send actions, pending change counts, save error reversion, and a Simulate save failure toggle.
- Simulate query failure toggles the orders resource and server query failure banners with Retry recovery.
- Column definition and column visibility controls backed by persisted grid state per placement.
- Action cell broadcasts structured interop messages and row clicks open `core-chart` in a host-owned dialog.
- Full-body `ds-empty-state` loading and error states with the `Core grid` loading copy.

## Design system components

| Package                | Class                   | Selector                 |
| ---------------------- | ----------------------- | ------------------------ |
| `@design-system/ui`    | `DsButton`              | `ds-button`              |
| `@design-system/ui`    | `DsBanner`              | `ds-banner`              |
| `@design-system/ui`    | `DsBannerAction`        | `[dsBannerAction]`       |
| `@design-system/ui`    | `DsEmptyState`          | `ds-empty-state`         |
| `@design-system/ui`    | `DsDesignSystemService` | service                  |
| `@design-system/forms` | `DsButtonToggleGroup`   | `ds-button-toggle-group` |
| `@design-system/forms` | `DsCheckbox`            | `ds-checkbox`            |
| `@design-system/forms` | `DsInput`               | `ds-input`               |
| `@design-system/forms` | `DsSelect`              | `ds-select`              |
| `@design-system/data`  | `DsPaginator`           | `ds-paginator`           |

## Custom components

| Component                                                                    | Path                                                                    | Purpose                                                                                                           |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `CoreGrid`                                                                   | `src/app/core-grid.ts`                                                  | Widget shell with mode toolbar, edit actions, loading and error states, interop adaptation, and grid composition. |
| `CoreGridEditableGrid`                                                       | `src/app/components/core-grid-editable-grid/core-grid-editable-grid.ts` | Editable client-side grid presentation with edit bar, banners, pagination, and AG Grid bindings.                  |
| `CoreGridServerGrid`                                                         | `src/app/components/core-grid-server-grid/core-grid-server-grid.ts`     | Infinite-row server grid presentation with query error banner and external paginator.                             |
| `CoreGridStore`                                                              | `src/app/state/core-grid.store.ts`                                      | Component-provided store for mode, orders resource, controllers, column specs, and placement state.               |
| `CoreGridGridSession`                                                        | `src/app/state/core-grid-grid-session.ts`                               | Imperative AG Grid session delegating to the editable and server sessions.                                        |
| `CoreGridEditableSession`                                                    | `src/app/state/core-grid-editable-session.ts`                           | Editable grid API binding, row transactions, column changes, and state persistence.                               |
| `CoreGridServerSession`                                                      | `src/app/state/core-grid-server-session.ts`                             | Server grid API binding, state persistence, and density refresh.                                                  |
| `WkGridLoadingOverlay`, `WkGridNoRowsOverlay`, `WkGridNoMatchingRowsOverlay` | `libs/widget-kit/grid/src/lib/cells/grid-overlays.ts`                   | Shared AG Grid overlay components.                                                                                |
| `WkGridTooltip`                                                              | `libs/widget-kit/grid/src/lib/cells/grid-tooltip.ts`                    | Shared AG Grid tooltip component.                                                                                 |
| `WkStatusCellRenderer`, `WkBooleanCellRenderer`, `WkActionCellRenderer`      | `libs/widget-kit/grid/src/lib/cells`                                    | Shared AG Grid cell renderers applied by column rules.                                                            |

## Storybook

Widget Storybook files under [storybook](../storybook/) render the real `CoreGrid` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation into content-only `features.docs.ts`, `design-system-components.docs.ts`, `custom-components.docs.ts`, `host-contract.docs.ts`, and `story-guide.docs.ts` files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`, which derives the What it is section from widget metadata.
[storybook/mocks](../storybook/mocks/index.ts) splits story args and presets, spies, fixture orders from `createMockDemoOrders()`, deferred and failing `CoreDemoService` providers, and play helpers built on the shared `@workspace/storybook` interaction helpers into concept files re-exported through `index.ts`.
[core-grid.stories.ts](../storybook/core-grid.stories.ts) registers `Widgets/Core/Data Display/Core Grid` with global autodocs and `ResizableWidgetFrame`, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `LoadingAction`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, `ContentError`, and `ActionError` stories.
`ResizableWidgetFrame` adds pixel `frameWidth`/`frameHeight` controls, a drag-resize handle, independent `cols`/`rows` header-size controls, and frame chrome controls for inspecting header, toolbar, and grid-scroll behavior.
Host intents appear in the Actions panel through the mock `onAction` spy.
Stories import the widget directly with no backend or Module Federation runtime; root services run in memory and widget state stays session-only.
Run `npx nx run design-system:storybook`; see [storybook.md](../../../../../../docs/storybook.md) for shared catalog, docs addon, and validation conventions.

## Tests

Widget-local Playwright coverage in [tests/core-grid.spec.ts](../tests/core-grid.spec.ts) runs with `npx nx run widgets-core-grid:e2e`; its [playwright.config.ts](../playwright.config.ts) starts only the local widget gateway and Core Grid dev server and targets the standalone preview through the gateway.
[core-grid.helpers.ts](../tests/core-grid.helpers.ts) holds AG Grid row, cell, and header locators plus the Core Grid readiness locator; preview loading and browser diagnostics use shared helpers from `@testing-utils/testing-utils`.
Follow the direct Playwright widget pattern in [testing.md](../../../../../../docs/testing.md): a fresh page per test and state created through widget controls.
Coverage:

- Editable grid: pagination labels, symbol header and instrument visibility toggles, edit mode activation and highlighting, invalid inline quantity blocking, Cancel revert, inline status options, bulk quantity and status validation, bulk apply and save, simulated save failure revert, and orders load error recovery via Retry.
- Server-paged grid: paging, full-dataset sorting, filtering and clearing a filter on a page-two row, page-size change, and query error recovery via Retry.
- Tooltips: plain and structured tooltip content on both grids, and empty AG Grid console diagnostics.

Showcase E2E in [tests/core-grid.spec.ts](../../../../../../tests/widgets/core-grid.spec.ts) (`npx playwright test tests/widgets/core-grid.spec.ts`) covers the seeded `core-dashboard` app, two placements with column visibility and header edits, per-placement isolation, widget-state payload without pagination, reload restoration, action broadcast, widget removal and state pruning, and Widget dialogs in [tests/shell/widget-dialogs.spec.ts](../../../../../../tests/shell/widget-dialogs.spec.ts): cell-click trigger, ignored action and edit-mode clicks, dialog heading, context consumed by `core-chart`, resize and maximize, and transient state pruning.
