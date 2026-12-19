# ADR 0013: Serve Local Widgets Through a Local Widget Host

## Status

Superseded by [ADR 0016](./0016-split-local-widget-gateway-and-selected-widget-servers.md)

## Date

2026-12-18

## Scope

- `widget`
- `tooling`

## Context

Each widget remote has its own dev server and port in the range `4201` to `4209`, so running showcase locally meant starting many servers.
The devcontainer only forwarded selected ports, which caused the widget menu to report unavailable remotes until every port was forwarded and reachable from the host browser.
A debate asked whether each widget needs its own port and requested one local server command for all widgets.

## Decision

Add `local-widget-host` in `tools/local-widget-host` as one local gateway on port `4300`.
It discovers widgets dynamically from `apps/widgets` by reading each widget's `project.json`, `module-federation.config.ts`, and `rspack.config.ts`.
It serves `/module-federation.manifest.json` mapping every container to `http://localhost:4300/widgets/<container>/remoteEntry.js`, proxies widget paths to their internal dev servers, adds CORS headers, and returns `502` responses with a clear message until a dev server is ready.
`npx nx run showcase:local` starts the gateway, all discovered widget dev servers, and showcase, passing `SHOWCASE_LOCAL_WIDGET_SERVER` to the host Rspack config.
In that mode showcase proxies `/module-federation.manifest.json` through `proxy.local.config.cjs` and excludes the static manifest asset.
Keep standalone `nx serve widgets-<name>` commands working for isolated remote development.

## Alternatives considered

- **Serve each widget on its own port and forward every port** - rejected as the default local workflow because it requires many commands, manifest edits, and devcontainer ports.
- **Use a single static manifest that lists all ports** - rejected because ports and fallback errors remain per-remote and ports must be forwarded individually.
- **Bundle all widgets into one Rspack dev server** - rejected because widgets should stay independent remotes with isolated builds and servers.
- **Proxy only in showcase without a separate gateway manifest endpoint** - rejected because the host needs consistent container URLs and the gateway also serves a discovery summary and error responses.

## Consequences

- Local development needs only showcase port `4200` and gateway port `4300` in the browser.
- The gateway is scanned at startup, so adding or removing a widget requires restarting the command.
- Individual widget ports remain implementation details for the gateway and for standalone runs.
- `.devcontainer/devcontainer.json` still forwards individual widget ports for standalone development plus `4200` and `4300`.
- The local host must stay in sync with widget config conventions.

## References

- [local-widget-host.md](../../tools/local-widget-host/docs/local-widget-host.md)
- [module-federation.md](../../apps/showcase/docs/module-federation.md)
- `tools/local-widget-host/server.mjs`
- `apps/showcase/proxy.local.config.cjs`
- Thread "Floating widget menu with metadata indexing"
