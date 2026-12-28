# widgets-credit-ratings

Module Federation remote for the Credit Ratings research widget, owned by `issuer-research` under `investment-research`.
It uses the shared `@widget-kit/instrument` panel to follow `research.instrument-selected.v1` and resolves credit ratings through `@research-service/research-service`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-credit-ratings
npx nx serve widgets-credit-ratings
npx nx run design-system:storybook
```
