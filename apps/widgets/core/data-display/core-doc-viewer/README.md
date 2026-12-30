# widgets-core-doc-viewer

Independently deployable Module Federation remote for the `core-doc-viewer` showcase widget that renders cited PDF documents and websites in a host-owned dialog, owned by `showcase-examples` in domain `core` and group `data-display`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npm install
npx nx build widgets-core-doc-viewer
npx nx serve widgets-core-doc-viewer
npx nx run design-system:storybook
```
