# Chart Theming and Licensing

Charts use design-system tokens for every visual value and update when the token library, color scheme, density, or runtime token overrides change.

## Palette

`createDsChartPalette(tokens)` builds a Highcharts v13 palette from the active semantic tokens:

- series colors: `primary`, `accent`, `info`, `success`, `warning`, `danger`
- background: `surface`
- neutral: `text`
- highlight: `primary`
- positive: `success`
- negative: `danger`

`createDsChartColorAxis(tokens)` builds a sequential color axis with stops from `primarySubtle`, `primaryBorder`, `primary`, and `accent` for heatmap and other value-scaled series.

Light and dark palette entries receive the same active token values.
Token library and color scheme changes flow through `DsDesignSystemService.tokens()`, so palette colors update deterministically instead of depending on system color preferences.
The palette injects Highcharts CSS custom properties scoped to the chart, and SVG fills use those variables so colors update without rebuilding chart geometry.

## Theme rules

`createDsChartTheme(tokens, densityTokens, options)` reads:

- color tokens for palette and explicit chart elements
- typography tokens for font family and font weights
- radius tokens for columns, bars, pie borders, and tooltips
- density tokens for spacing and font sizes
- `reducedMotion` to disable chart and series animation
- `credits` to control the licensing display
- `colorAxis` and `pane` defaults for heatmap and gauge charts
- gauge dial, pivot, and data label styling, bubble marker sizing, and heatmap borders

Widget SCSS only sizes the chart host.
Do not override Highcharts SVG styles or add `::ng-deep` and `!important` rules in widgets.
Extend `resolveChartOptions()` or `createDsChartTheme()` in `libs/widget-kit/chart` when a shared rule is needed.

## Density and color scheme updates

`WkChart` computes resolved options from `DsDesignSystemService` signals.
When `density`, `densityScales`, `tokens`, or `colorScheme` changes, the component recalculates the theme and calls `chart.update()` on the live chart.

## Credits and licensing

Highcharts credits remain enabled by default because the project does not hold a Highcharts license.
`WK_CHART_LICENSE_ACTIVE` in `libs/widget-kit/chart/src/lib/config/wk-chart-config.ts` is the single switch for the license state:

```ts
export const WK_CHART_LICENSE_ACTIVE = false;
```

When a Highcharts license is acquired, set it to `true` and rebuild so every chart in the host and widget remotes hides credits.
For a runtime or host-specific override, provide `provideWkChartConfig({ credits: false })` or pass partial `Highcharts.CreditsOptions`.
Highcharts v13 does not use a runtime license key; disabling credits is the licensed configuration.
Never disable credits without a license.
The toolkit only registers Highcharts Core modules marked for the `highcharts` product, including `highcharts-more` and `heatmap`; separately licensed Highcharts Stock, Maps, and Gantt modules stay excluded until a license is held.
