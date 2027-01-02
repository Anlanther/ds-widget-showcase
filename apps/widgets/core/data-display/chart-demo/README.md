# widgets-chart-demo

Module Federation remote for the Chart Demo showcase widget.
It demonstrates the shared Highcharts toolkit from `@widget-kit/chart` with line, column, bar, pie, donut, gauge, bubble, scatter, and heatmap chart modes, opt-in gauge, bubble, and heatmap modules, design-system theming, persisted chart state, and interop point selection.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-chart-demo
npx nx serve widgets-chart-demo
npx nx run widgets-chart-demo:e2e
npx nx run design-system:storybook
```
