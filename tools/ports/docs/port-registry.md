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

- `tools/widget-plugin` allocates the next free widget port in the configured range, skips reserved ports, and leaves widget dev server ports container-internal without editing `.devcontainer/devcontainer.json`.
- `apps/showcase/rspack.config.ts`, `apps/showcase/proxy.local.config.cjs`, `tools/local-widget-host/server.mjs`, and `tools/local-backend/server.mjs` read their default ports from the registry.
- `tools/ports/graph.mjs` starts the Nx project graph on the reserved `nxGraph` port.

## Commands

Start the Nx project graph on port `4600`:

```sh
npm run graph
```

The command fails fast with a clear message when the port is already in use instead of shifting to another port.

Validate the registry, widget ports, manifest entries, project configuration, and devcontainer forwarding:

```sh
npx nx run ports:check
```

Add missing fixed browser-facing ports to `.devcontainer/devcontainer.json` `forwardPorts`:

```sh
npx nx run ports:sync-devcontainer
```

## Changing ports

1. Edit `tools/ports/ports.json`.
2. Run `npx nx run ports:sync-devcontainer` so `.devcontainer/devcontainer.json` forwards any new fixed port.
3. Run `npx nx run ports:check` to confirm widget manifest entries, project configuration, and forwarding agree.
4. Update the affected documentation.
