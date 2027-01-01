# widgets-config-grid

Module Federation remote for the Config Grid showcase widget, owned by `showcase-examples` in domain `core` and group `data-display`.

It subscribes to `core.config-endpoint.v1` interop messages, loads the grid endpoint from `@core-demo-service/core-demo-service`, and renders AG Grid column definitions, row data, and grid features from the returned configuration.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-config-grid
npx nx serve widgets-config-grid
npx nx run design-system:storybook
```
