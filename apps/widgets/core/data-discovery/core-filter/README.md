# widgets-core-filter

Module Federation remote for the Core Filter showcase widget.
It composes country, date, industry, company, and rating filters in stacked or horizontal layouts with the shared design system, persists filter, layout, and saved filter snapshot state per placement, broadcasts a filter summary on the app channel, and broadcasts config demo endpoint URLs for the config grid and config chart widgets.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-core-filter
npx nx serve widgets-core-filter
npx nx run widgets-core-filter:e2e
npx nx run design-system:storybook
```
