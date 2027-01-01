# widgets-config-chart

Module Federation remote for the Config Chart showcase widget, owned by `showcase-examples` in domain `core` and group `data-display`.

It subscribes to `core.config-endpoint.v1` interop messages, loads the chart endpoint from `@core-demo-service/core-demo-service`, and renders Highcharts from the returned configuration.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-config-chart
npx nx serve widgets-config-chart
npx nx run design-system:storybook
```
