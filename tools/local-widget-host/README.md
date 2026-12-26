# local-widget-host

Local development gateway and selected widget dev server runner for showcase widget remotes.
It discovers widgets under grouped `apps/widgets/<domain>/<widget-group>/<widget>` paths through the shared validated inventory, serves a combined Module Federation manifest on port `4300`, serves immutable published release assets under `/releases/`, and starts chosen widget dev servers by widget or project in a separate process.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

Start the gateway on port `4300`:

```sh
npx nx run local-widget-host:serve
```

Start selected widget dev servers in another terminal by widget, owning project or domain:

```sh
npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message
npx nx run local-widget-host:serve-widgets --projects=issuer-research
npx nx run local-widget-host:serve-widgets --domains=investment-research
```

Start showcase separately with `npx nx run showcase:local`.
Regenerate the local development manifest with `npx nx run local-widget-host:sync-manifest`.
Published immutable release assets under `dist/widgets-registry` are served at `http://localhost:4300/releases/...`; see [docs/index.md](./docs/index.md) for details.
