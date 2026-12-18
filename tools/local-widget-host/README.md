# local-widget-host

Local development server for showcase widget remotes.
It discovers every widget under `apps/widgets`, starts their dev servers, and exposes all remotes through one HTTP server at `http://localhost:4300`.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npx nx run local-widget-host:serve
```

Start the widget host together with the showcase host:

```sh
npx nx run showcase:local
```
