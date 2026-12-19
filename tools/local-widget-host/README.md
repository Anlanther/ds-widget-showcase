# local-widget-host

Local development gateway and selected widget dev server runner for showcase widget remotes.
It discovers widgets under `apps/widgets`, serves a combined Module Federation manifest on port `4300`, and starts chosen widget dev servers in a separate process.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

Start the gateway on port `4300`:

```sh
npx nx run local-widget-host:serve
```

Start selected widget dev servers in another terminal:

```sh
npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message
```

Start showcase separately with `npx nx run showcase:local`.
