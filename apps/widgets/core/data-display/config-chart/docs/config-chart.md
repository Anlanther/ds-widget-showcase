# Config Chart Widget

`apps/widgets/core/data-display/config-chart` is a showcase widget remote that renders a `<wk-chart>` from an endpoint-provided configuration.
It is exposed as `./Widget` and `./Metadata`, registered in `apps/showcase/public/module-federation.manifest.json` as `widgets_config_chart` on port `4210`, and seeded with `core-filter` and `config-grid` in the `core-dashboard` app's `config-demos` workspace.
The widget metadata is defined in [config-chart.metadata.ts](../src/app/constants/config-chart.metadata.ts).

## Layout

```text
apps/widgets/core/data-display/config-chart/
  storybook/
    config-chart.stories.ts
    config-chart.mocks.ts
    tsconfig.json
  src/app/
    config-chart.{ts,html,scss}
    constants/config-chart.constants.ts
    constants/config-chart.metadata.ts
    state/config-chart.store.ts
    state/config-chart-options.ts
```

`ConfigChart` is the content-only widget shell with the single `host` input, endpoint interop subscription, config header, error banner and Retry action, idle and loading states, and `<wk-chart>`.
`ConfigChartStore` is component-provided and owns the endpoint signal, config `resource()`, loading and error states, and derived `WkChartOptions`.
`buildConfigChartOptions()` in [config-chart-options.ts](../src/app/state/config-chart-options.ts) is a pure builder that maps serializable chart configs to `WkChartOptions`.

## Endpoint interop

`ConfigChart` subscribes to `InteropMessageType.ConfigEndpoint` (`core.config-endpoint.v1`) with `injectInterop()`.
When a valid `ConfigEndpointPayload` arrives whose URL matches `/api/core-demo/config-chart`, the store calls `CoreDemoService.getChartConfig(url)` with `firstValueFrom(...)` inside a `resource()` loader.
Messages for other endpoints are ignored.
The Config demos section in `core-filter` publishes the chart endpoint URL with the Broadcast chart config button.
Without a broadcast, the widget shows the idle state until an endpoint message arrives.

## Config mapping

Each `CoreDemoChartConfig` returns a chart type, title, description, categories, optional axes, legend and data label settings, tooltip settings, and series data.
The builder maps them to `WkChartOptions` while leaving palette, typography, grid lines, tooltips, credits, accessibility, and responsive rules to the shared `@widget-kit/chart` theme:

- `chartType` becomes the chart and series type.
- `categories` become the category x axis for category charts.
- `xAxis` and `yAxis` map titles, axis type, decimal rules, and label value formats.
- `legend` enables or disables the legend; `dataLabels` toggles series labels.
- `tooltip` maps shared mode and value prefix or suffix.
- `series` map stable ids, names, types, stacked groups, pie inner sizes, legend visibility, and data points.

The widget keys its chart view by config id so switching between chart types recreates `<wk-chart>` cleanly instead of mutating Highcharts series types in place.

The seeded config chart endpoint returns five chart types at random:

- `revenue-line` - multi-series line chart of quarterly recurring and services revenue.
- `regional-bar` - horizontal bar chart ranking regional sales with data labels.
- `allocation-pie` - donut chart of portfolio allocation by asset class.
- `risk-scatter` - scatter chart comparing equities and fixed income by volatility and return.
- `traffic-area` - stacked area chart of monthly sessions by channel.

## Loading, error and state

The config resource shows a loading empty state or the `<wk-chart>` loading overlay while the mock service waits for its 1 to 3 second response.
Unknown or rejected endpoints surface the service error in a danger `ds-banner` with a Retry action.
The Reload config button requests another random configuration from the same endpoint.
The widget keeps only transient placement state and does not persist chart state.

## Features

- Renders an endpoint-provided `CoreDemoChartConfig` through `<wk-chart>`.
- Subscribes to `core.config-endpoint.v1` messages and loads `/api/core-demo/config-chart` through `CoreDemoService.getChartConfig(url)`.
- Maps chart type, categories, axes, legend, data labels, tooltip, and series into `WkChartOptions`.
- Keys the chart by config id so switching chart types recreates `<wk-chart>`.
- Shows idle, loading, error with Retry, and Reload config states.
- Keeps transient placement state only.

## Design system components

- `DsBadge` (`ds-badge`) - config name badge.
- `DsBanner` (`ds-banner`) and `DsBannerAction` (`[dsBannerAction]`) - error banner and inline action.
- `DsButton` (`ds-button`) - Reload and Retry actions.
- `DsEmptyState` (`ds-empty-state`) - idle and loading states.
- `WkChart` (`wk-chart`) - shared Highcharts component from `@widget-kit/chart`.

## Custom components

- `ConfigChart` - widget shell in [config-chart.ts](../src/app/config-chart.ts).
- `ConfigChartStore` - component-provided store in [config-chart.store.ts](../src/app/state/config-chart.store.ts).
- `buildConfigChartOptions` - pure `WkChartOptions` builder in [config-chart-options.ts](../src/app/state/config-chart-options.ts).

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `ConfigChart` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/) owns Config Chart story args, interop and fixture providers, and the `config-chart.host.onAction` and `config-chart.config.getChartConfig` Actions spies.
[storybook/docs](../storybook/docs/) builds the component docs from [config-chart.docs.ts](../storybook/config-chart.docs.ts).
[config-chart.stories.ts](../storybook/config-chart.stories.ts) surfaces the widget under `Widgets/Core/Data Display/Config Chart` with global autodocs, `ResizableWidgetFrame`, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError` stories.
Stories without an interop broadcast render the idle state.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for shared Storybook conventions.

## Tests

Showcase coverage lives in [tests/widgets/config-widgets.spec.ts](../../../../../../tests/widgets/config-widgets.spec.ts) and runs with the root Playwright suite.
It broadcasts the chart endpoint from `core-filter` in the seeded `config-demos` workspace, forces each of the five random configurations, and verifies the chart renders each distinct chart type with clean console diagnostics.
