# widgets-grid-demo

Module Federation remote for the Grid Demo showcase widget.
It demonstrates a composable AG Grid setup with editable and server-paged grids plus Finance, HR, Inventory, and Performance examples using shared column rules, design-system theming, Enterprise features, editing, state persistence, CoreDemoService data, and widget actions.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-grid-demo
npx nx serve widgets-grid-demo
npx nx run widgets-grid-demo:e2e
npx nx run design-system:storybook
```
