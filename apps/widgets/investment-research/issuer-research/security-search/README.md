# widgets-security-search

Module Federation remote for the Security Search research widget.
It searches mock securities through `@instrument-service/instrument-service` and publishes the selected instrument identifier on the app channel.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-security-search
npx nx serve widgets-security-search
npx nx run design-system:storybook
```
