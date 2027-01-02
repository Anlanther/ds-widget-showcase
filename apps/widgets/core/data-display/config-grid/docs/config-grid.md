# Config Grid Widget

`apps/widgets/core/data-display/config-grid` is a showcase widget remote that renders AG Grid from an endpoint-provided configuration.
It is exposed as `./Widget` and `./Metadata`, registered in `apps/showcase/public/module-federation.manifest.json` as `widgets_config_grid` on port `4209`, and seeded with `core-filter` and `config-chart` in the `core-dashboard` app's `config-demos` workspace.
The widget metadata is defined in [config-grid.metadata.ts](../src/app/constants/config-grid.metadata.ts).

## Layout

```text
apps/widgets/core/data-display/config-grid/
  storybook/
    config-grid.stories.ts
    config-grid.mocks.ts
    tsconfig.json
  src/app/
    config-grid.{ts,html,scss}
    constants/config-grid.constants.ts
    constants/config-grid.grid.constants.ts
    constants/config-grid.metadata.ts
    state/config-grid.store.ts
    state/config-grid-columns.ts
```

`ConfigGrid` is the content-only widget shell with the single `host` input, endpoint interop subscription, config header, error banner and Retry action, idle and loading states, and the AG Grid element.
`ConfigGridStore` is component-provided and owns the endpoint signal, config `resource()`, loading and error states, and derived grid options.
`resolveConfigGridColumnDefs()` in [config-grid-columns.ts](../src/app/state/config-grid-columns.ts) maps serializable config column definitions to shared `GridColumnSpec` values and resolves them through `resolveGridColumns()`.

## Endpoint interop

`ConfigGrid` subscribes to `InteropMessageType.ConfigEndpoint` (`core.config-endpoint.v1`) with `injectInterop()`.
When a valid `ConfigEndpointPayload` arrives whose URL matches `/api/core-demo/config-grid`, the store calls `CoreDemoService.getGridConfig(url)` with `firstValueFrom(...)` inside a `resource()` loader.
Messages for other endpoints are ignored.
The Config demos section in `core-filter` publishes the grid endpoint URL with the Broadcast grid config button.
Without a broadcast, the widget shows the idle state until an endpoint message arrives.

## Config mapping

Each `CoreDemoGridConfig` returns serializable `columnDefs`, `rowData`, and `gridOptions`.
The widget maps them to AG Grid and the shared toolkit:

- `kind` maps to `GridColumnSpec.kinds` for text, number, currency, percent, date, datetime, boolean, and status formatting and cell renderers.
- `filter` maps to AG Grid text, number, or date filters, or `false` for `none`.
- `options` map to status badge options with labels and tones.
- `editor` maps to text, number, select, or checkbox editors with required, min, max, and oneOf validators.
- `editable`, `pinned`, `width`, `minWidth`, `flex`, `hide`, `sortable`, and `tooltip` map through column specs and `resolveGridColumns()`.
- `gridOptions` drive pagination and page size, row selection mode and checkboxes, row and header heights, quick filter text, single-click editing, stop-editing-on-blur, row animation, default column definitions, and pinned top or bottom rows.

The widget registers only Community AG Grid modules: client-side row model and API, column, row, and cell APIs, cell styles, event API, locale, pagination with page numbers, pinned rows, quick filter, row selection, text, number, date and quick filters, text, number, select and checkbox editors, tooltips, and render API.
Loading and empty overlays use the shared `@widget-kit/grid` overlay components.

The seeded config grid endpoint returns five configurations at random, each exercising a different feature combination:

- `orders-blotter` - paginated, sortable, and filterable order blotter with multi-row checkbox selection, pinned reference, editable quantity, and status badges.
- `editable-budget` - inline editing with single-click edit, single-row selection, checkbox editors, and a pinned totals row.
- `compact-watchlist` - compact row and header heights, quick-filtered to bank holdings, limited sorting, and a pinned right change column.
- `risk-matrix` - pinned top summary row, click-based multi-row selection, pagination, percentage utilisation, and breach flags.
- `trade-journal` - inline select and text editing, date filters, tooltips, and a pinned P&L column without pagination.

## Loading, error and state

The config resource shows a loading empty state or AG Grid loading overlay while the mock service waits for its 1 to 3 second response.
Unknown or rejected endpoints surface the service error in a danger `ds-banner` with a Retry action.
The Reload config button requests another random configuration from the same endpoint.
The widget keeps only transient placement state and does not persist config or grid state.

## Features

- Renders an endpoint-provided `CoreDemoGridConfig` through the shared `@widget-kit/grid` column rules and overlay components.
- Subscribes to `core.config-endpoint.v1` messages and loads `/api/core-demo/config-grid` through `CoreDemoService.getGridConfig(url)`.
- Maps serializable column definitions, row data, and grid options into AG Grid columns, data, and feature inputs.
- Supports text, number, currency, percent, date, datetime, boolean, and status column kinds, filters, editors, validators, pinned rows, pagination, and quick filter.
- Shows idle, loading, error with Retry, and Reload config states.
- Keeps transient placement state only.

## Design system components

- `DsBadge` (`ds-badge`) - config name badge.
- `DsBanner` (`ds-banner`) and `DsBannerAction` (`[dsBannerAction]`) - error banner and inline action.
- `DsButton` (`ds-button`) - Reload and Retry actions.
- `DsEmptyState` (`ds-empty-state`) - idle and loading states.

## Custom components

- `ConfigGrid` - widget shell in [config-grid.ts](../src/app/config-grid.ts).
- `ConfigGridStore` - component-provided store in [config-grid.store.ts](../src/app/state/config-grid.store.ts).
- `resolveConfigGridColumnDefs` - maps config column definitions to shared `GridColumnSpec` values in [config-grid-columns.ts](../src/app/state/config-grid-columns.ts).

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `ConfigGrid` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/) owns Config Grid story args, interop and fixture providers, and the `config-grid.host.onAction` and `config-grid.config.getGridConfig` Actions spies.
[storybook/docs](../storybook/docs/) builds the component docs from [config-grid.docs.ts](../storybook/config-grid.docs.ts).
[config-grid.stories.ts](../storybook/config-grid.stories.ts) surfaces the widget under `Widgets/Core/Data Display/Config Grid` with global autodocs, `ResizableWidgetFrame`, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError` stories.
Stories without an interop broadcast render the idle state.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for shared Storybook conventions.

## Tests

Showcase coverage lives in [tests/widgets/config-widgets.spec.ts](../../../../../../tests/widgets/config-widgets.spec.ts) and runs with the root Playwright suite.
It broadcasts the grid endpoint from `core-filter` in the seeded `config-demos` workspace, forces each of the five random configurations, and verifies the grid applies the returned column definitions, data, and features with clean console diagnostics.
