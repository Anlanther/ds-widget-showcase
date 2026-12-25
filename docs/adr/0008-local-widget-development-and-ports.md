# ADR 0008: Local Widget Development and Ports

## Status

Superseded

The requirement that `ports:check` validate devcontainer forwarding is superseded by [ADR 0028: CI Port Validation Independent of Devcontainer Configuration](./0028-ci-port-validation-independent-of-devcontainer-configuration.md).
The other local widget development decisions in this record remain applicable.

The flat `apps/widgets` discovery and fixed widget selection details are extended by [ADR 0025](./0025-domain-nested-widget-layout-and-stable-identity.md), which adds nested discovery, project selection and inventory-generated development manifests while keeping the split local commands, ports and standalone preview decisions.

## Date

2026-12-20

## Scope

- `widget`
- `tooling`
- `devcontainer`
- `local-widget-host`
- `ports`

## Context

Each widget remote has its own dev server and port in the `4201` to `4299` range, so running showcase locally once meant starting many servers, and the devcontainer only forwarded selected ports, which caused the widget menu to report unavailable remotes until every port was forwarded and reachable from the host browser.
An earlier decision introduced `local-widget-host` as one local gateway on port `4300` and made `npx nx run showcase:local` start the gateway, every discovered widget dev server, and showcase from one command, but that coupled the long-lived showcase dev server to widget dev server lifecycle so changing which widgets run required cancelling the whole job and restarting it, and developers could not choose a subset of widget remotes to build and serve while keeping the gateway and showcase running.
The gateway also scanned widget directories only at startup, so adding or removing a widget directory required restarting the combined command, and the widget generator still added each new widget dev server port to `forwardPorts` in `.devcontainer/devcontainer.json`.
The forwarded port list grows with one entry per widget and the devcontainer must be rebuilt or reopened after each addition, and `forwardPorts` accepts only individual port numbers or `host:port` values, so a range cannot replace the list.
Standalone widget previews requested through the gateway path also failed because generated widget entry pages used `<base href="/">`, which made asset requests go to the gateway root.

## Decision

### Local widget gateway and split commands

- Keep `local-widget-host` in `tools/local-widget-host` as one local gateway on port `4300` that discovers widgets dynamically from `apps/widgets` by reading each widget's `project.json`, `module-federation.config.ts`, and `rspack.config.ts`.
- Re-discover widgets under `apps/widgets` on manifest and summary requests instead of only at startup, and include only widgets whose dev server port is reachable in `/module-federation.manifest.json`, so the selected widget dev servers define which widgets are available to showcase.
- Map every available container to `http://localhost:4300/widgets/<container>/remoteEntry.js`, proxy widget paths to their internal dev servers, add CORS headers, return `502` responses with a clear message when a dev server is not ready, and list every discovered widget with an `available` flag and its dev server port at `/`.
- Split local development into three independent continuous commands:
    - `npx nx run showcase:local` starts only the showcase dev server on port `4200` with `SHOWCASE_LOCAL_WIDGET_SERVER=http://localhost:4300`, keeping the existing manifest proxy through `apps/showcase/proxy.local.config.cjs` and the static manifest exclusion.
    - `npx nx run local-widget-host:serve` starts only the local widget gateway on port `4300`.
    - `npx nx run local-widget-host:serve-widgets` starts widget dev servers through Nx `serve` with `--excludeTaskDependencies`, so widget dev servers do not start showcase as a task dependency.
- Have `serve-widgets` start every discovered widget by default and accept `--widgets=<names>` or `LOCAL_WIDGETS` with comma-separated widget directory names, Nx project names, or container names, while running no gateway or showcase process so cancelling or restarting widget dev servers leaves the gateway and showcase jobs running.
- Showcase fetches the manifest when the page loads, so reload the showcase page after starting or stopping widget dev servers, and `serve-widgets` discovers widget directories only when it starts, so restart it after adding or removing a widget directory or changing its selection.
- Keep `npx nx run-many -t serve -p showcase widgets-<name>` and standalone preview commands working for direct runs, and keep the gateway proxy contract, CORS headers, and devcontainer port requirements unchanged.

### Ports and standalone previews

- Forward only the fixed browser-facing workspace ports in `.devcontainer/devcontainer.json`: `4200` for showcase, `4300` for the local widget gateway, `4400` for the local backend, `4500` for Storybook, and `4600` for the Nx project graph.
- Keep widget dev server ports in the `4201` to `4299` range internal to the container, and stop adding widget ports to `forwardPorts` from the widget generator per [ADR 0007](./0007-widget-remote-structure-generator-and-tests.md).
- Validate widget port range, uniqueness, and manifest and Rspack consistency in `ports:check`, while requiring only the fixed browser-facing ports in `forwardPorts`.
- Generate widget entry pages with `<base href="./" />` and update existing widget entry pages, so standalone previews work at `http://localhost:4300/widgets/<container>/` through the gateway without an extra forwarded port.
- Keep direct `nx serve widgets-<name>` runs available for isolated debugging, with developers forwarding that single port on demand through the editor Ports view or auto-forwarding.
- Local widget host, showcase, workspace, and skill documentation use the split workflow, and `showcase:local`, `local-widget-host:serve`, and `local-widget-host:serve-widgets` have distinct responsibilities.

## Alternatives considered

- **Serve each widget on its own port and forward every port** - rejected as the default local workflow because it requires many commands, manifest edits, and devcontainer ports.
- **Use a single static manifest that lists all ports** - rejected because ports and fallback errors remain per-remote and ports must be forwarded individually.
- **Bundle all widgets into one Rspack dev server** - rejected because widgets should stay independent remotes with isolated builds and servers.
- **Proxy only in showcase without a separate gateway manifest endpoint** - rejected because the host needs consistent container URLs and the gateway also serves a discovery summary and error responses.
- **Keep the all-in-one `showcase:local` command and add selection flags** - rejected because restarting or changing widget dev servers would still cancel and reset the showcase dev server job.
- **Make the gateway manifest list every discovered widget regardless of running dev servers** - rejected because unstarted widgets appear as catalog failures and warnings instead of reflecting the selected widgets.
- **Pass the same widget selection to the gateway and the widget serve command** - rejected because it duplicates selection state and requires restarting the gateway whenever the selected widgets change.
- **Require the gateway to be restarted after adding or removing widgets** - rejected because the gateway can cheaply re-discover widget directories on manifest requests, keeping the process long-lived.
- **Remove the gateway and serve each widget directly** - rejected because one browser-facing gateway port and combined manifest remain simpler for showcase.
- **Forward the whole widget port range in `forwardPorts`** - rejected because `forwardPorts` supports only individual ports or `host:port` values, not ranges.
- **Keep generating one forwarded port per widget** - rejected because every new widget requires editing and rebuilding the devcontainer, while the gateway already gives the browser one stable origin.
- **Rely on editor auto-forwarding for all widget ports** - rejected as the default workflow because it is tool-dependent and still exposes many ports; it remains suitable only for ad-hoc direct port debugging.
- **Add a separate preview gateway or second port** - rejected because the local widget gateway already proxies `/widgets/<container>/...`; a relative base href makes standalone previews work on the existing gateway.

## Consequences

### Positive

- Widget dev servers can be started, stopped, or restarted without cancelling the showcase or gateway jobs, and developers can choose which widget remotes are built and served with `--widgets=<names>`.
- The manifest reflects only widgets with running dev servers, avoiding catalog warnings for unselected widgets, and adding a widget directory is discovered on the next manifest request without restarting the gateway.
- Creating more widgets no longer edits `.devcontainer/devcontainer.json` or requires a devcontainer rebuild, and local development uses `4200`, `4300`, and `4400` in the browser while standalone previews use `http://localhost:4300/widgets/<container>/`.

### Negative

- Local development uses separate terminals for the gateway, showcase, and widget dev servers.
- The gateway probes widget ports on manifest and summary requests, adding a small local network check.
- `serve-widgets` discovers widget directories only when it starts, so restart it after adding or removing a widget directory or changing its selection.
- The showcase page must be reloaded to fetch the updated manifest after widget availability changes.
- Direct widget dev server ports are reachable only inside the container unless a developer explicitly forwards one.

### Neutral

- The relative base href matters for widget standalone previews, and the generator and existing widget entry pages keep it in sync.
- The gateway remains in sync with widget config conventions.
- Local widget host, showcase, workspace, and skill documentation use the split workflow.

## References

- [local-widget-host.md](../../tools/local-widget-host/docs/local-widget-host.md)
- [port-registry.md](../../tools/ports/docs/port-registry.md)
- [module-federation.md](../../apps/showcase/docs/module-federation.md)
- [widget-library.md](../../tools/widget-plugin/docs/widget-library.md)
- [workspace.md](../workspace.md)
- `tools/local-widget-host/server.mjs`
- `tools/local-widget-host/serve-widgets.mjs`
- `tools/local-widget-host/widget-discovery.mjs`
- `tools/ports/check-ports.mjs`
- `apps/showcase/proxy.local.config.cjs`
- [ADR 0007: Widget Remote Structure, Generator, and Tests](./0007-widget-remote-structure-generator-and-tests.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
