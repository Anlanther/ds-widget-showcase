# widgets-core-filter

Module Federation remote for the Core Filter showcase widget.
It composes collapsible country, date, industry, company, and rating filters with the shared design system, persists filter state and saved filter snapshots per placement, and broadcasts a filter summary on the app channel.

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
