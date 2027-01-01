# Port Registry

`tools/ports/ports.json` is the single source of truth for local workspace ports.
`tools/ports/lib/ports.mjs` reads it for Node scripts and exposes the typed constants used by TypeScript configs.

## Allocated ports

| Service                                        | Port          | Config key                     |
| ---------------------------------------------- | ------------- | ------------------------------ |
| showcase host and static server                | `4200`        | `showcase`                     |
| widget remote dev servers (container-internal) | `4201`-`4299` | `widgets.start`, `widgets.end` |
| local widget gateway                           | `4300`        | `localWidgetHost`              |
| local mock backend                             | `4400`        | `localBackend`                 |
| design system Storybook                        | `4500`        | `storybook`                    |
| Nx project graph                               | `4600`        | `nxGraph`                      |

Every numeric top-level key in `ports.json` is treated as a reserved port.
Widget remotes are allocated from the `widgets` range and never use a reserved port.
Only the fixed reserved ports are forwarded from the container to the host; widget dev server ports are reached through the local widget gateway on port `4300`.

## Layout

- `check-ports.mjs` - `ports:check` and `ports:sync-devcontainer` CLI entrypoint; parses `--fix`, runs the checks and optional local devcontainer synchronization, and reports the result.
- `graph.mjs` - Nx project graph launcher.
- `lib/ports.mjs` - port registry accessors (`PORTS`, `FIXED_PORTS`, `SHOWCASE_PORT`) and widget port allocation helpers.
- `lib/checks.mjs` - registry, widget port, development manifest sync and project configuration validation.
- `lib/devcontainer.mjs` - local `.devcontainer/devcontainer.json` `forwardPorts` planning and synchronization.
- `tests/` - CLI consistency, validation rule and devcontainer synchronization tests.

## Commands

```sh
npm run graph                 # Nx project graph on port 4600; fails fast when the port is in use
npx nx run ports:check        # validate registry, widget ports, manifest and project config
npx nx run ports:sync-devcontainer  # add missing fixed ports locally (never in CI)
npx nx run ports:test         # run the tool tests
npx nx run local-widget-host:sync-manifest  # regenerate the development manifest
```

`ports:check` never reads `.devcontainer/devcontainer.json`, so CI validation does not depend on local devcontainer configuration.
`ports:check` runs in `.github/workflows/ci.yml`; `ports:sync-devcontainer` is local-only.

## Consumers

- `tools/local-widget-host`, `tools/local-backend`, `tools/local-dev/stop-local.mjs` and `apps/showcase/rspack.config.ts` read ports from `lib/ports.mjs` or `ports.json`.
- `tools/widget-plugin` allocates widget ports with the helpers in `lib/ports.mjs`.
- `tools/local-widget-host` validates the widget inventory and generates `apps/showcase/public/module-federation.manifest.json`.

## Changing ports

1. Edit `tools/ports/ports.json`.
2. Run `npx nx run ports:sync-devcontainer` to forward new fixed ports in your local devcontainer.
3. Run `npx nx run local-widget-host:sync-manifest` when a widget port changes, then `npx nx run ports:check`.
4. Update `docs/` where the affected port is documented.
