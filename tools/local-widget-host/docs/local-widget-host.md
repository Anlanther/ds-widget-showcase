# Local Widget Host

`local-widget-host` runs every showcase widget remote behind one local HTTP server on port `4300`.
It discovers widgets dynamically from `apps/widgets`, so adding a new widget remote does not require editing a central list or command.

## Behavior

1. [server.mjs](../server.mjs) scans `apps/widgets/*` for directories with `project.json`, `module-federation.config.ts`, and `rspack.config.ts`.
2. Each discovered widget contributes its Nx project name, Module Federation container name, and dev server port.
3. The gateway serves `/module-federation.manifest.json` with every container mapped to `http://localhost:4300/widgets/<container>/remoteEntry.js`.
4. Requests under `/widgets/<container>/...` are proxied to that widget's dev server on its existing internal port `4201`-`4209`.
5. The gateway adds CORS headers and returns `502` responses with a clear message until a widget dev server is listening.
6. The gateway also serves `/` with a JSON summary of discovered widgets and their remote entry URLs.

The internal widget dev server ports are implementation details for the combined server.
Only ports `4200` for showcase and `4300` for the widget gateway are needed in the browser during `showcase:local`.

## Commands

Start the combined widget host and all widget dev servers:

```sh
npx nx run local-widget-host:serve
```

Start the combined widget host, all widget dev servers, and showcase:

```sh
npx nx run showcase:local
```

`showcase:local` sets `SHOWCASE_LOCAL_WIDGET_SERVER=http://localhost:4300` for the showcase dev server.
[apps/showcase/rspack.config.ts](../../../apps/showcase/rspack.config.ts) then uses [proxy.local.config.cjs](../../../apps/showcase/proxy.local.config.cjs) to proxy `/module-federation.manifest.json` to the gateway and excludes the static manifest from local assets, so showcase receives the combined manifest from the single widget server.
Showcase loads widget components and metadata from the gateway URLs at `http://localhost:4300/widgets/<container>/...`.

Restart the command after adding or removing a widget directory so discovery picks it up.

Optional flags and environment variables:

- `--port=<port>` or `LOCAL_WIDGET_HOST_PORT` changes the gateway port from `4300`.
- `LOCAL_WIDGET_HOST_PUBLIC_ORIGIN` changes the public origin written into the manifest URLs, defaulting to `http://localhost:<port>`.
- `--gateway-only` starts only the gateway server without spawning widget dev servers.
- `--showcase` starts showcase alongside widget dev servers, which is what the `showcase:local` target invokes.

## Devcontainer

`.devcontainer/devcontainer.json` forwards ports `4200` and `4300`, plus the individual widget ports for standalone `nx serve widgets-<name>` runs.
Rebuild or reopen the devcontainer after changing `forwardPorts`, or add the ports in the editor Ports view.
