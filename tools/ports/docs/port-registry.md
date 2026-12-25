# Port Registry

`tools/ports/ports.json` is the single source of truth for local workspace ports.
`tools/ports/ports.mjs` reads it for Node scripts, and `tools/ports/ports.ts` exposes typed constants for TypeScript configs.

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

## Consumers

- `tools/local-widget-host` reads the validated widget inventory from `tools/projects/widget-inventory.mjs` for flat and nested widget roots, rejects duplicate Nx project names, widget types, containers or ports, and generates the local development manifest from that inventory.
- `tools/widget-plugin` allocates the next free widget port from the validated widget inventory in the configured range, skips reserved ports, validates the registered `--project`, and leaves widget dev server ports container-internal without editing `.devcontainer/devcontainer.json` or `apps/showcase/public/module-federation.manifest.json`.
- `apps/showcase/rspack.config.ts`, `apps/showcase/proxy.local.config.cjs`, `tools/local-widget-host/server.mjs`, and `tools/local-backend/server.mjs` read their default ports from the registry.
- `tools/ports/graph.mjs` starts the Nx project graph on the reserved `nxGraph` port.

## Commands

Start the Nx project graph on port `4600`:

```sh
npm run graph
```

The command fails fast with a clear message when the port is already in use instead of shifting to another port.

Validate the registry, validated widget inventory across flat and nested roots, local development manifest entries, and project configuration:

```sh
npx nx run ports:check
```

Regenerate `apps/showcase/public/module-federation.manifest.json` from the widget inventory:

```sh
npx nx run local-widget-host:sync-manifest
```

`ports:check` does not read `.devcontainer/devcontainer.json`, so CI validation does not depend on a developer's local devcontainer configuration.
When using a devcontainer locally, add missing fixed browser-facing ports to its `forwardPorts` with:

```sh
npx nx run ports:sync-devcontainer
```

`ports:check`, `projects:check` and `interop:check-docs` run in `.github/workflows/ci.yml`, so port, ownership and manifest drift fails CI.
The optional devcontainer synchronization command is not part of CI validation.

## Changing ports

1. Edit `tools/ports/ports.json`.
2. When using a devcontainer locally, run `npx nx run ports:sync-devcontainer` so it forwards any new fixed port.
3. Run `npx nx run local-widget-host:sync-manifest` when a widget port changes, then run `npx nx run ports:check` to confirm widget manifest entries, project configuration and inventory agree.
4. Update the affected documentation.
