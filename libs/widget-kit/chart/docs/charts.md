# Chart Toolkit

`@widget-kit/chart` in `libs/widget-kit/chart` is the shared Highcharts toolkit for showcase widgets.
It provides the `WkChart` component, design-system theme and palette builders, common option resolution, DateService-backed datetime axis formatting, licensing configuration, and persisted chart state.

## Highcharts integration

- Widgets render `<wk-chart>` and pass domain chart options and opt-in module names; they do not construct Highcharts charts or import Highcharts runtime modules directly.
- The toolkit imports Highcharts v13 ESM from `highcharts/esm/highcharts` and registers the shared `accessibility` and `no-data-to-display` modules.
- Additional Highcharts Core modules stay opt-in per chart through the `WkChart` `[modules]` input: `more` loads `highcharts/esm/highcharts-more` for gauge and bubble, and `heatmap` loads `highcharts/esm/modules/heatmap`.
- Separately licensed Highcharts Stock, Maps, and Gantt modules stay unused while no license is held.
- The package and Highcharts module specifiers are shared singletons in `createSharedConfig()` so the host and remotes resolve one module identity.
- `WkChart` loads requested modules once, shows its loading overlay while they load, surfaces module load failures through `wkchart-error`, requires a definite height from its widget, uses `ResizeObserver` to call `chart.reflow()`, and destroys the chart on component destroy.

## `WkChart`

```ts
import { Component } from "@angular/core";
import { WkChart, type WkChartOptions } from "@widget-kit/chart";

@Component({
    selector: "app-example-chart",
    imports: [WkChart],
    template: `
        <div class="example-chart">
            <wk-chart
                [options]="options"
                [modules]="modules"
                [loading]="loading()"
                (chartInstance)="onChartReady($event)"
            />
        </div>
    `,
})
export class ExampleChart {
    protected readonly options: WkChartOptions = {
        title: { text: "Orders per day" },
        accessibility: {
            description: "Area chart showing orders placed per day.",
        },
        xAxis: { categories: ["10 Dec", "11 Dec"] },
        series: [
            {
                id: "orders",
                type: "area",
                name: "Orders",
                data: [2, 1],
            },
        ],
    };
}
```

Inputs and outputs:

- `options` - required `Highcharts.Options` typed as `WkChartOptions`; provides chart-specific data, titles, axes, and series.
- `loading` - optional boolean; shows the token-styled spinner overlay and defers initial chart creation until loading completes.
- `modules` - optional `readonly WkChartModule[]` of opt-in module names (`more` or `heatmap`); modules load once and chart creation waits until they are registered.
- `chartInstance` - emits the created `WkChartInstance`; use it for `ChartStateController` or imperative chart actions.

The component applies `resolveChartOptions()` automatically, so widget options inherit the design-system theme and common rules without extra configuration.

## Common rules

`createDsChartTheme(tokens, densityTokens, options)` builds the shared theme from active design tokens and density tokens.
It covers:

- palette and series colors
- chart background, spacing, font family, and base font size
- left-aligned title and subtitle styles
- axis labels, axis titles, grid lines, and tick styling
- legend item, hover, and hidden styles
- tooltip background, border, radius, padding, shadow, and text styles
- credits styling and licensing state
- line, area, column, bar, pie, scatter, bubble, gauge, and heatmap defaults
- pane, gauge dial and pivot, and heatmap color axis defaults
- data label styling
- `noData` text
- narrow-container responsive rule
- reduced-motion animation behavior

`createDsChartColorAxis(tokens)` builds the sequential color axis used by heatmap and other value-scaled charts from active design tokens; the shared theme applies it automatically.

`resolveChartOptions(widgetOptions, themeOptions)` applies the theme beneath widget options.
Scalar values from the widget win, objects merge recursively, `series` and `colors` arrays replace theme values, `xAxis` and `yAxis` objects or arrays inherit shared styling, and responsive rules concatenate shared rules first.

Use `resolveChartOptions()` directly only when building options outside `<wk-chart>`, such as tests or advanced chart orchestration.

## Date axes

Import `createDsChartDateTimeLabelFormatter()` from `@widget-kit/chart` and assign it to datetime axis labels so label formatting goes through `DateService`.

```ts
import { createDsChartDateTimeLabelFormatter } from "@widget-kit/chart";

const options = {
    xAxis: {
        type: "datetime" as const,
        labels: {
            formatter: createDsChartDateTimeLabelFormatter("dd MMM"),
        },
    },
    series: [{ id: "value", type: "line" as const, data: [] }],
};
```

## Storybook

`WkChart` has a colocated `wk-chart.stories.ts` story file with `Widget Kit/Chart/Chart` title, required docs description headings, deterministic chart options, loading and no-data states, a mobile viewport story, and an Actions spy for `chartInstance`.
Chart stories follow the chart instructions and verify theme, color scheme, density, and credits with no Highcharts console errors or warnings.

## Accessibility and mobile

- Every chart option set includes a `title.text` or `accessibility.description` so screen readers receive a meaningful chart description.
- The accessibility module is loaded by the toolkit and enabled in the shared theme.
- Charts reflow when their container changes size in Gridster, the sidebar, or compact layout.
- Chart hosts use token-only SCSS with a definite height and no horizontal overflow.
- Reduced motion disables chart animations through `DsMediaQueryService`.
