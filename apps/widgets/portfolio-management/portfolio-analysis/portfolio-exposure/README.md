# widgets-portfolio-exposure

Module Federation remote for the Portfolio Exposure research widget, owned by `portfolio-exposure` under `portfolio-management`.
It uses the shared `@widget-kit/instrument` panel to follow `research.instrument-selected.v1` and resolves portfolio exposure through `@portfolio-service/portfolio-service`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-portfolio-exposure
npx nx serve widgets-portfolio-exposure
npx nx run design-system:storybook
```
