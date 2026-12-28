# Local Widget Host Key Paths

This document lists the key files, modules, tests, and docs for the local widget host gateway.
Gateway behavior, commands, flags, manifests, and devcontainer requirements live in [local-widget-host.md](./local-widget-host.md).

## local-widget-host

`local-widget-host` is the local development gateway in `tools/local-widget-host` that discovers widgets under grouped `apps/widgets/<domain>/<widget-group>/<widget>` paths through the shared validated inventory and serves them through one gateway port.
It reads each widget project's container name, dev server port, ownership metadata and widget type, rejects duplicate project, widget type, container or port entries, serves a combined `module-federation.manifest.json` with only reachable dev servers, proxies `/widgets/<container>/...` requests to that widget's dev server, serves immutable published release assets under `/releases/...`, and adds CORS headers.
`npx nx run local-widget-host:serve` starts only the gateway; `npx nx run local-widget-host:serve-widgets --widgets=<names>` or `--projects=<ids>` starts selected widget dev servers in a separate process; `npx nx run local-widget-host:sync-manifest` regenerates the local development manifest from the inventory.

Key paths:

- `tools/local-widget-host/server.mjs` - gateway CLI entrypoint, port and public origin resolution, discovery startup and gateway lifecycle.
- `tools/local-widget-host/gateway/gateway-server.mjs` - gateway HTTP server lifecycle, coalesced widget refresh and handler wiring.
- `tools/local-widget-host/gateway/gateway-router.mjs` - ordered route table and request dispatch for manifest, summary, inventory, release asset and widget proxy paths.
- `tools/local-widget-host/gateway/gateway-handlers.mjs` - named manifest, summary, inventory, release asset and widget proxy handlers plus manifest and widget summary payload builders.
- `tools/local-widget-host/gateway/gateway-release-assets.mjs` - release asset path resolution, content types, cache headers and file streaming under `/releases/`.
- `tools/local-widget-host/gateway/gateway-widget-proxy.mjs` - widget proxy target parsing and dev server request forwarding.
- `tools/local-widget-host/gateway/gateway-widget-availability.mjs` - widget dev server port probing.
- `tools/local-widget-host/gateway/gateway-http.mjs` - CORS headers and JSON, text and preflight response helpers.
- `tools/local-widget-host/gateway/gateway-router.test.mjs`, `gateway-handlers.test.mjs`, `gateway-release-assets.test.mjs`, `gateway-widget-proxy.test.mjs`, `gateway-widget-availability.test.mjs`, `gateway-server.test.mjs` and `server.test.mjs` - routing, handler payload, release asset, proxy, availability, lifecycle and port resolution tests.
- `tools/local-widget-host/serve-widgets.mjs` - selected widget dev server runner.
- `tools/local-widget-host/discovery/widget-discovery.mjs` - validated widget inventory consumption and development manifest builder for grouped roots.
- `tools/local-widget-host/discovery/widget-selection.mjs` - widget and project selection parsing and matching.
- `tools/local-widget-host/sync-manifest.mjs` - writes `apps/showcase/public/module-federation.manifest.json` from the inventory.
- `tools/local-widget-host/project.json` - `serve`, `serve-widgets`, `sync-manifest`, and `test` targets.
- `tools/local-widget-host/docs/local-widget-host.md` - behavior, commands, flags, development manifest rules, and devcontainer requirements.
