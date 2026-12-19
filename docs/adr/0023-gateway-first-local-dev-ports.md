# ADR 0023: Keep Widget Dev Server Ports Internal Behind the Local Gateway

## Status

Accepted

## Date

2026-12-19

## Scope

- `widget`
- `tooling`
- `devcontainer`

## Context

`tools/local-widget-host` already exposes every widget remote through one gateway on port `4300`, and `showcase:local` uses that gateway for local development.
The widget generator still added each new widget dev server port to `forwardPorts` in `.devcontainer/devcontainer.json`, and ADR 0014 recorded that behavior.
As widgets grow, that list grows with one entry per widget, and the devcontainer must be rebuilt or reopened after each addition.
`forwardPorts` accepts only individual port numbers or `host:port` values, so a range cannot replace the list.
Standalone widget previews requested through the gateway path failed because generated widget entry pages used `<base href="/">`, which made asset requests go to the gateway root.

## Decision

Forward only the fixed browser-facing workspace ports in `.devcontainer/devcontainer.json`: `4200` for showcase, `4300` for the local widget gateway, `4400` for the local backend, `4500` for Storybook, and `4600` for the Nx project graph.
Keep widget dev server ports in the `4201`-`4299` range internal to the container.
Stop adding widget ports to `forwardPorts` from the widget generator.
Validate widget port range, uniqueness, and manifest/rspack consistency in `ports:check`, while requiring only the fixed browser-facing ports in `forwardPorts`.
Generate widget entry pages with `<base href="./" />` and update existing widget entry pages, so standalone previews work at `http://localhost:4300/widgets/<container>/` through the gateway without an extra forwarded port.
Keep direct `nx serve widgets-<name>` runs available for isolated debugging, with developers forwarding that single port on demand through the editor Ports view or auto-forwarding.

## Alternatives considered

- **Forward the whole widget port range in `forwardPorts`** - rejected because `forwardPorts` supports only individual ports or `host:port` values, not ranges.
- **Keep generating one forwarded port per widget** - rejected because every new widget requires editing and rebuilding the devcontainer, while the gateway already gives the browser one stable origin.
- **Rely on editor auto-forwarding for all widget ports** - rejected as the default workflow because it is tool-dependent and still exposes many ports; it remains suitable only for ad-hoc direct port debugging.
- **Add a separate preview gateway or second port** - rejected because the local widget gateway already proxies `/widgets/<container>/...`; a relative base href makes standalone previews work on the existing gateway.
- **Bundle all widgets into one server** - rejected because widgets stay independently built and served Module Federation remotes.

## Consequences

- Creating more widgets no longer edits `.devcontainer/devcontainer.json` or requires a devcontainer rebuild.
- Local development uses `4200` and `4300` in the browser; standalone previews use `http://localhost:4300/widgets/<container>/`.
- Direct widget dev server ports are reachable only inside the container unless a developer explicitly forwards one.
- The relative base href matters for widget standalone previews; the generator and existing widget entry pages keep it in sync.
- This amends the devcontainer forwarding behavior recorded in [ADR 0014](./0014-generate-widget-remotes-with-local-plugin.md); the rest of ADR 0014 still applies.

## References

- [ADR 0014](./0014-generate-widget-remotes-with-local-plugin.md)
- [ADR 0016](./0016-split-local-widget-gateway-and-selected-widget-servers.md)
- [port-registry.md](../../tools/ports/docs/port-registry.md)
- [local-widget-host.md](../../tools/local-widget-host/docs/local-widget-host.md)
- [widget-library.md](../../tools/widget-plugin/docs/widget-library.md)
- `tools/ports/check-ports.mjs`
- `tools/widget-plugin/src/generators/widget-library/generator.ts`
- `tools/widget-plugin/src/generators/widget-library/files/src/index.html.template`
- Conversation on Nx graph port conflicts and devcontainer port management
