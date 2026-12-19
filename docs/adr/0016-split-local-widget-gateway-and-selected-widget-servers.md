# ADR 0016: Split Local Widget Gateway and Selected Widget Dev Servers

## Status

Accepted

## Date

2026-12-19

## Scope

- `widget`
- `tooling`

## Context

ADR 0013 introduced `local-widget-host` and made `npx nx run showcase:local` start the gateway, every discovered widget dev server, and showcase from one command.
That coupled the long-lived showcase dev server to widget dev server lifecycle, so changing which widgets run required cancelling the whole job and restarting it.
Developers also could not choose a subset of widget remotes to build and serve while keeping the gateway and showcase running.
The gateway scanned widget directories only at startup, so adding or removing a widget directory also required restarting the combined command.

## Decision

Split local development into three independent continuous commands.
`npx nx run showcase:local` starts only the showcase dev server on port `4200` with `SHOWCASE_LOCAL_WIDGET_SERVER=http://localhost:4300`, keeping the existing manifest proxy and static manifest exclusion.
`npx nx run local-widget-host:serve` starts only the local widget gateway on port `4300`.
`npx nx run local-widget-host:serve-widgets` starts widget dev servers through Nx `serve` with `--excludeTaskDependencies`, so widget dev servers do not start showcase as a task dependency.
`serve-widgets` starts every discovered widget by default and accepts `--widgets=<names>` or `LOCAL_WIDGETS` with comma-separated widget directory names, Nx project names, or container names.
It runs no gateway or showcase process, so cancelling or restarting widget dev servers leaves the gateway and showcase jobs running.

The gateway re-discovers widgets under `apps/widgets` on manifest and summary requests instead of only at startup.
`/module-federation.manifest.json` includes only widgets whose dev server port is reachable, so the selected widget dev servers define which widgets are available to showcase.
The gateway proxy still returns `502` responses for unavailable widgets, and `/` lists every discovered widget with an `available` flag and its dev server port.
Showcase still fetches the manifest when the page loads, so reload the showcase page after starting or stopping widget dev servers.
Keep `npx nx run-many -t serve -p showcase widgets-<name>` and standalone preview commands working for direct runs.

## Alternatives considered

- **Keep the all-in-one `showcase:local` command and add selection flags** - rejected because restarting or changing widget dev servers would still cancel and reset the showcase dev server job.
- **Make the gateway manifest list every discovered widget regardless of running dev servers** - rejected because unstarted widgets appear as catalog failures and warnings instead of reflecting the selected widgets.
- **Pass the same widget selection to the gateway and the widget serve command** - rejected because it duplicates selection state and requires restarting the gateway whenever the selected widgets change.
- **Require the gateway to be restarted after adding or removing widgets** - rejected because the gateway can cheaply re-discover widget directories on manifest requests, keeping the process long-lived.
- **Remove the gateway and serve each widget directly** - rejected for the same reasons as ADR 0013: one browser-facing gateway port and combined manifest remain simpler for showcase.

## Consequences

### Positive

- Widget dev servers can be started, stopped, or restarted without cancelling the showcase or gateway jobs.
- Developers can choose which widget remotes are built and served with `--widgets=<names>`.
- The manifest reflects only widgets with running dev servers, avoiding catalog warnings for unselected widgets.
- Adding a widget directory is discovered on the next manifest request without restarting the gateway.

### Negative

- Local development now uses separate terminals for the gateway, showcase, and widget dev servers.
- The gateway probes widget ports on manifest and summary requests, adding a small local network check.
- `serve-widgets` discovers widget directories only when it starts, so restart it after adding or removing a widget directory or changing its selection.
- The showcase page must be reloaded to fetch the updated manifest after widget availability changes.

### Neutral

- `showcase:local`, `local-widget-host:serve`, and `local-widget-host:serve-widgets` now have distinct responsibilities.
- The gateway proxy contract, CORS headers, and devcontainer port requirements are unchanged.
- Local widget host, showcase, workspace, and skill documentation must use the split workflow.

## References

- [ADR 0013](./0013-serve-local-widgets-through-local-widget-host.md)
- [local-widget-host.md](../../tools/local-widget-host/docs/local-widget-host.md)
- [module-federation.md](../../apps/showcase/docs/module-federation.md)
- `tools/local-widget-host/server.mjs`
- `tools/local-widget-host/serve-widgets.mjs`
- `tools/local-widget-host/widget-discovery.mjs`
- `apps/showcase/proxy.local.config.cjs`
- Thread "Split widget part of showcase:local"
