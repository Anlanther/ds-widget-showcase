# widgets-order-blotter

Independently deployable Module Federation remote for the `order-blotter` showcase widget, owned by `order-execution` (`trading-execution`).
It reviews mock order records and execution progress from `@order-service/order-service`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-order-blotter
npx nx serve widgets-order-blotter
npx nx run design-system:storybook
```
