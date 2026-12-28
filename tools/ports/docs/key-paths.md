# Ports Key Paths

This document lists the key files, modules, tests, and docs for the workspace port registry and graph tooling.
Port registry behavior, allocation, validation, and change steps live in [port-registry.md](./port-registry.md).

## ports

`ports` is the workspace port registry and graph launcher in `tools/ports`.
It owns `ports.json` as the single source of truth for local ports, widget port allocation helpers, the Nx graph launcher, and optional local devcontainer port synchronization.
`npx nx run ports:check` validates the registry, the shared widget inventory across grouped roots, development manifest entries, and project configuration without reading devcontainer configuration; `npx nx run ports:sync-devcontainer` optionally updates a local `.devcontainer/devcontainer.json`, and `npm run graph` starts the Nx project graph target.
See [port-registry.md](./port-registry.md).

Key paths:

- `tools/ports/ports.json` - shared workspace port registry.
- `tools/ports/ports.mjs` and `ports.ts` - Node and typed TypeScript port accessors.
- `tools/ports/check-ports.mjs` - registry and inventory validation, manifest sync validation, and optional `--fix` local devcontainer synchronization entrypoint.
- `tools/ports/checks/port-checks.mjs` and `checks/devcontainer-sync.mjs`, plus `tools/ports/rules/port-registry-rules.mjs`, `rules/manifest-port-rules.mjs`, `rules/project-config-rules.mjs` and `rules/devcontainer-port-rules.mjs` - check use case, devcontainer forward-port synchronization and pure registry, manifest, project configuration and devcontainer rules.
- `tools/ports/rules/port-registry-rules.test.mjs`, `manifest-port-rules.test.mjs`, `project-config-rules.test.mjs` and `devcontainer-port-rules.test.mjs`, plus `tools/ports/checks/devcontainer-sync.test.mjs` and `tools/ports/check-ports.test.mjs` - pure rule, devcontainer synchronization and CLI entrypoint tests.
- `tools/ports/graph.mjs` - Nx project graph launcher.
- `tools/ports/project.json` - `check`, `sync-devcontainer`, `graph`, and `test` targets.
- `tools/ports/docs/port-registry.md` - allocated ports, consumers, commands, and change steps.
