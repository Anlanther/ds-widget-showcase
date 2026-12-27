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

## Module layout

Pure rules live under `rules/` and the check and synchronization use cases under `checks/`; `check-ports.mjs`, `graph.mjs`, `ports.mjs`, `ports.ts` and `ports.json` stay at the package root.

- [check-ports.mjs](../check-ports.mjs) is the `ports:check` and `ports:sync-devcontainer` CLI entrypoint; it parses `--fix`, runs the checks and optional devcontainer synchronization, and reports the result.
- [checks/port-checks.mjs](../checks/port-checks.mjs) is the check use case; it reads the shared widget inventory, local development manifest, showcase project and Storybook project, then runs the registry, manifest and project configuration rules.
- [rules/port-registry-rules.mjs](../rules/port-registry-rules.mjs) holds pure port parsing and the `ports.json` fixed-port, duplicate, widget-range and overlap rules.
- [rules/manifest-port-rules.mjs](../rules/manifest-port-rules.mjs) holds pure widget inventory, development manifest entry, coverage and sync rules.
- [rules/project-config-rules.mjs](../rules/project-config-rules.mjs) holds pure showcase `serve-static`, local environment and Storybook port checks.
- [rules/devcontainer-port-rules.mjs](../rules/devcontainer-port-rules.mjs) parses `forwardPorts` entries and computes the missing forwarded port plan.
- [checks/devcontainer-sync.mjs](../checks/devcontainer-sync.mjs) reads and writes the local `.devcontainer/devcontainer.json` using that plan.
- `rules/port-registry-rules.test.mjs`, `rules/manifest-port-rules.test.mjs`, `rules/project-config-rules.test.mjs`, `rules/devcontainer-port-rules.test.mjs`, `checks/devcontainer-sync.test.mjs` and `check-ports.test.mjs` cover the pure rules, synchronization use case and CLI entrypoint.

## Consumers

- `tools/local-widget-host` reads the validated widget inventory from `tools/projects/widget-inventory.mjs` for grouped widget roots, rejects duplicate Nx project names, widget types, containers or ports, and generates the local development manifest from that inventory.
- `tools/widget-plugin` allocates the next free widget port from the validated widget inventory in the configured range, skips reserved ports, validates the registered `--project`, and leaves widget dev server ports container-internal without editing `.devcontainer/devcontainer.json` or `apps/showcase/public/module-federation.manifest.json`.
- `apps/showcase/rspack.config.ts`, `apps/showcase/proxy.local.config.cjs`, `tools/local-widget-host/server.mjs`, and `tools/local-backend/server.mjs` read their default ports from the registry.
- `tools/ports/graph.mjs` starts the Nx project graph on the reserved `nxGraph` port.

## Commands

Start the Nx project graph on port `4600`:

```sh
npm run graph
```

The command fails fast with a clear message when the port is already in use instead of shifting to another port.

Validate the registry, validated widget inventory across grouped roots, local development manifest entries, and project configuration:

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
