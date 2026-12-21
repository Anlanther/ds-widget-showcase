# local-backend

Local mock backend for showcase OAuth sessions, design system preferences, workspace widgets, persisted widget state, channels, and user apps.
It serves JSON endpoints under `/api` on port `4400` and persists state to `tmp/local-backend/state.json`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npx nx run local-backend:serve
```

Showcase local development proxies `/api` to this server. See [docs/local-backend.md](./docs/local-backend.md) for endpoints and options.
