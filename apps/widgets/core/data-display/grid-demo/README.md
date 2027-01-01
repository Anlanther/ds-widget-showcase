# widgets-grid-demo

Module Federation remote for the Grid Demo showcase widget.
It demonstrates a composable AG Grid setup with a client-side editable grid and a Community server-paged grid using shared column rules, design-system theming, editing, state persistence, and widget actions.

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
