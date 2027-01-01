# Local Widget Host

`local-widget-host` runs showcase widget remotes behind one local HTTP gateway on port `4300`.
It discovers widget remotes dynamically from the validated workspace inventory, so adding a new widget directory does not require editing a central list.

## Behavior

1. [discovery/widget-discovery.mjs](../discovery/widget-discovery.mjs) reads the shared inventory in [widget-inventory.mjs](../../projects/widget-inventory.mjs), which scans grouped `apps/widgets/<domain>/<widget-group>/<widget>` directories containing `project.json`, `module-federation.config.ts`, and `rspack.config.ts`.
2. The shared inventory rejects duplicate Nx project names, widget type IDs, federation container names or dev server ports, rejects unsupported widget directory depth, rejects unregistered capability groups and rejects a domain folder whose name differs from its `domain:<id>` tag.
   `serve-widgets`, the gateway and `ports:check` consume the same validated inventory.
3. Each discovered widget contributes its directory name, relative path, Nx project name, owning project and domain IDs, Module Federation container name, dev server port and widget type.
4. [server.mjs](../server.mjs) is the gateway CLI entrypoint; it resolves the port and public origin, discovers widgets and starts [gateway/gateway-server.mjs](../gateway/gateway-server.mjs), which owns gateway lifecycle and coalesced widget refresh.
5. [gateway/gateway-router.mjs](../gateway/gateway-router.mjs) defines the ordered route table for `/module-federation.manifest.json`, the summary and inventory paths, `/releases/...` and `/widgets/<container>/...`, answering `OPTIONS` preflight requests and mapping handler failures to `500` responses.
6. [gateway/gateway-handlers.mjs](../gateway/gateway-handlers.mjs) owns the named manifest, summary, inventory, release asset and widget proxy handlers; [gateway/gateway-widget-availability.mjs](../gateway/gateway-widget-availability.mjs) probes dev server ports; [gateway/gateway-http.mjs](../gateway/gateway-http.mjs) owns CORS headers and JSON, text and preflight responses.
7. [gateway/gateway-release-assets.mjs](../gateway/gateway-release-assets.mjs) resolves and streams `/releases/...` files from `dist/widgets-registry` (or `WIDGET_REGISTRY_ROOT`) with extension-based content types and immutable cache headers for versioned widget paths.
8. [gateway/gateway-widget-proxy.mjs](../gateway/gateway-widget-proxy.mjs) parses `/widgets/<container>/...` targets and proxies them to that widget's dev server on its internal port from the widget port range in [ports.json](../../ports/ports.json), rewriting `Host` and `Origin` headers.
   This also serves each widget's standalone preview at `http://localhost:4300/widgets/<container>/`, because generated widget entry pages use a relative base href.
   The proxy returns `502` responses with a clear message until a widget dev server is listening, so a GitHub Pages Showcase can load local remotes.
9. The gateway serves `/module-federation.manifest.json` with only the widgets whose dev server port is reachable, mapping each container to `http://localhost:4300/widgets/<container>/remoteEntry.js`.
   It re-discovers widgets and probes dev server ports on manifest and gateway summary requests, so it can stay running while widget dev servers start, stop, or change.
   The gateway also serves `/` with a JSON summary of every discovered widget, its dev server port, an `available` flag, and its widget, ownership and capability grouping metadata, and serves the same discovery list at `/widget-inventory.json` for the Showcase widget catalog.
   Each entry includes `domainId`, `widgetGroupId` and `widgetGroupName` from the validated inventory and domain group registry.
10. The gateway adds CORS and private-network preflight headers to HTTP responses.
11. [serve-widgets.mjs](../serve-widgets.mjs) resolves the `serve-widgets` widget and project selection and starts the selected widget projects through Nx `serve` with `--excludeTaskDependencies`.

Internal modules are grouped into `gateway/` for HTTP gateway modules and `discovery/` for widget discovery and selection, while `server.mjs`, `serve-widgets.mjs` and `sync-manifest.mjs` stay at the package root as entrypoints.

## Immutable release assets

`tools/releases/publish-release.mjs` copies built widget assets to `dist/widgets-registry/widgets/<project>/<widget>/<version>/` and verifies their digests.
[gateway/gateway-release-assets.mjs](../gateway/gateway-release-assets.mjs) serves those files at `http://localhost:4300/releases/widgets/<project>/<widget>/<version>/...` using immutable cache headers.
Set `WIDGET_REGISTRY_ROOT` or pass `--registry-root` to the release publisher when a different directory is needed.
This path supports the deployed catalogue and release smoke test; it does not change widget dev server discovery or the development manifest.

## Development manifest

[apps/showcase/public/module-federation.manifest.json](../../../apps/showcase/public/module-federation.manifest.json) is a generated local development file for preview flows that still need a static manifest.
Regenerate it from the widget inventory after adding, moving or removing a widget:

```sh
npx nx run local-widget-host:sync-manifest
```

`npx nx run ports:check` fails when the file is out of sync with the inventory.
The generator never edits this file, and the local development manifest is not the deployed widget catalogue.
The gateway's `/module-federation.manifest.json` remains the source for local showcase runs and includes only reachable remotes.

The internal widget dev server ports are implementation details for the combined server.
Only ports `4200` for showcase, `4300` for the widget gateway, and `4400` for the local backend are used during local development.

## Commands

Start the local backend on port `4400`:

```sh
npm run serve:backend
```

Start only the widget gateway on port `4300`:

```sh
npm run serve:gateway
```

Start showcase on port `4200` with the local manifest proxy:

```sh
npm run serve:showcase
```

Start the selected widget dev servers in a separate terminal:

```sh
npm run serve:widgets -- --widgets=send-message,receive-message
npm run serve:widgets -- --projects=issuer-research
npm run serve:widgets -- --domains=investment-research
```

Run those commands in separate terminals for local development.
`showcase:local` starts only showcase and sets `SHOWCASE_LOCAL_WIDGET_SERVER=http://localhost:4300` and `SHOWCASE_LOCAL_BACKEND=http://localhost:4400` for [apps/showcase/rspack.config.ts](../../../apps/showcase/rspack.config.ts).
[apps/showcase/rspack.config.ts](../../../apps/showcase/rspack.config.ts) then uses [proxy.local.config.cjs](../../../apps/showcase/proxy.local.config.cjs) to proxy `/api` to the local backend and `/module-federation.manifest.json` to the gateway, and excludes the static manifest from local assets, so showcase receives the combined manifest from the single widget server.
Showcase loads widget components and metadata from the gateway URLs at `http://localhost:4300/widgets/<container>/...`.

`local-widget-host:serve-widgets` starts every discovered widget when `--widgets`, `--projects` and `--domains` are all omitted.
`--widgets=<names>` and the `LOCAL_WIDGETS` environment variable accept comma-separated widget directory names, relative nested paths such as `core/messaging/send-message`, Nx project names, container names or widget types.
`--projects=<ids>` (also `--project=<id>`) and the `LOCAL_PROJECTS` environment variable accept comma-separated registered project IDs such as `issuer-research` and start every widget owned by those projects.
`--domains=<ids>` (also `--domain=<id>`) and the `LOCAL_DOMAINS` environment variable accept comma-separated registered domain IDs such as `investment-research` and start every widget in those domains.
`--widgets=all`, `--projects=all` and `--domains=all` start every discovered widget.
`curl http://localhost:4300/` lists the discovered widget names, ownership metadata and whether each dev server is available.
The command uses Nx `serve` with `--excludeTaskDependencies` so it starts only the selected widget dev servers and does not start showcase.

Run `npm run stop:local` to stop the gateway, showcase, backend and widget dev servers before rerunning Playwright after widget inventory or release fixture changes.
Widget dev servers run in their own command, so cancelling or restarting them does not cancel the gateway or showcase jobs.
The gateway re-discovers widget directories on manifest requests, so adding or removing a widget directory does not require restarting the gateway.
`serve-widgets` discovers widgets when it starts, so restart it after adding or removing a widget directory or changing the selection.
Reload the showcase page after starting or stopping widget dev servers so it fetches the updated manifest.

A deployed Showcase on GitHub Pages can point at the default `http://localhost:4300/module-federation.manifest.json` gateway URL while the gateway and selected widget dev servers run locally; see [deployment.md](../../../docs/deployment.md).

Optional flags and environment variables:

- `--port=<port>` or `LOCAL_WIDGET_HOST_PORT` changes the gateway port from the `localWidgetHost` value in `tools/ports/ports.json`.
- `LOCAL_WIDGET_HOST_PUBLIC_ORIGIN` changes the public origin written into the manifest URLs, defaulting to `http://localhost:<port>`.
- `WIDGET_REGISTRY_ROOT` changes the immutable release asset directory served under `/releases/`, defaulting to `dist/widgets-registry`.
- `--widgets=<names>` or `LOCAL_WIDGETS` selects widget dev servers for `serve-widgets`.
- `--projects=<ids>` (or `--project=<ids>`) or `LOCAL_PROJECTS` selects widget dev servers by owning project ID for `serve-widgets`.
- `--domains=<ids>` (or `--domain=<ids>`) or `LOCAL_DOMAINS` selects widget dev servers by domain ID for `serve-widgets`.

## Devcontainer

`.devcontainer/devcontainer.json` forwards only the fixed browser-facing ports `4200`, `4300`, `4400`, `4500`, and `4600`.
Widget dev server ports stay internal to the container and are reached through the gateway on `4300`, so adding widget remotes does not require editing `forwardPorts`.
`npx nx run ports:sync-devcontainer` adds missing fixed ports, `npx nx run ports:check` verifies the registry, widget port assignments and development manifest, and `npx nx run local-widget-host:sync-manifest` regenerates the development manifest.
Rebuild or reopen the devcontainer after changing `forwardPorts`, or add the ports in the editor Ports view.
