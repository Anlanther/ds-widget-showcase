# Widget Charts

Read this when adding or changing a chart in a widget remote.

## Rules

- Read [ADR 0004](../../../../docs/adr/0004-shared-widget-libraries-and-toolkits.md), `docs/charts.md`, and `libs/widget-kit/chart/docs/index.md` before adding or changing a chart.
- Render charts with `<wk-chart>` from `@widget-kit/chart`.
- Keep chart options in a pure builder and do not import Highcharts runtime modules directly in widget code.
- Provide a chart title or accessibility description, give the host a definite height, and keep widget SCSS to sizing and layout.
- Load chart data with `resource()` and `firstValueFrom(...)`.
- Pass the loading signal to `[loading]` and keep error, retry, and empty states explicit.
- Persist the selected mode with `PersistedWidgetState<T>` and chart interaction state with `chartStateKey()` and `ChartStateController`.
- Use one chart ID per chart or mode and dispose controllers with the view.
- Format datetime axes through `createDsChartDateTimeLabelFormatter()` and `DateService`.
- Keep Highcharts credits enabled by default.
- Change `WK_CHART_LICENSE_ACTIVE` or use `provideWkChartConfig()` only when a license is in place.
- Publish chart point actions through `injectInterop()` and the message catalog, and emit host notices through `host().onAction`.
- Use `widget-kit/chart` theme rules instead of widget-level chart colors.
- Load the `chart-manager` skill for chart-specific work.
