# Local Widget Development

This document covers the local widget gateway, running the host and widget dev servers together, and local validation commands.
Host startup, shared runtime, build configuration, and workbench loading live in [module-federation.md](./module-federation.md).

## Local widget server

[local-widget-host](../../../tools/local-widget-host/docs/local-widget-host.md) reads the validated widget inventory for grouped `apps/widgets/<domain>/<widget-group>/<widget-name>` roots, rejects duplicate project, widget type, container or port entries, and exposes reachable dev servers through one HTTP gateway on port `4300`.
The gateway serves `/module-federation.manifest.json` with every widget whose dev server port is reachable, mapped to `/widgets/<container>/remoteEntry.js`, serves `/widget-inventory.json` with capability grouping and ownership discovery data, and proxies each widget path to its internal dev server port.
It also serves immutable release assets published under `dist/widgets-registry/widgets/<project>/<widget>/<version>/` at `/releases/...` with immutable cache headers for the deployed catalogue mode; override the directory with `WIDGET_REGISTRY_ROOT` when needed.
`npx nx run local-widget-host:serve` starts only the gateway on port `4300`.
`npx nx run showcase:local` starts only showcase on port `4200`, passing `SHOWCASE_LOCAL_WIDGET_SERVER=http://localhost:4300` and `SHOWCASE_LOCAL_BACKEND=http://localhost:4400` to [rspack.config.ts](../rspack.config.ts).
In that mode showcase excludes the static manifest asset and [proxy.local.config.cjs](../proxy.local.config.cjs) proxies `/module-federation.manifest.json` and `/widget-inventory.json` to the gateway and `/api` to the local backend, so showcase points at the single widget gateway and backend.
`npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message` or `--projects=issuer-research` starts only the selected widget dev servers and does not start showcase.

The gateway re-discovers widget directories and probes their dev server ports on manifest requests, so the gateway and showcase can stay running while widget dev servers start, stop, or change.
Reload the showcase page after changing which widget dev servers are running.
See [local-widget-host.md](../../../tools/local-widget-host/docs/local-widget-host.md) for flags and environment options.

The local backend in [tools/local-backend](../../../tools/local-backend/docs/local-backend.md) stores OAuth sessions, the shared app and workspace catalog, shared composition definitions, and per-user state on port `4400`.
[proxy.local.config.cjs](../proxy.local.config.cjs) proxies `/api` requests to `SHOWCASE_LOCAL_BACKEND`, defaulting to `http://localhost:4400`.
`npx nx run local-backend:serve` starts the mock backend and writes state to `tmp/local-backend/state.json`, seeding the shared catalog and composition fixtures when the state file is created or reset.
A deployed Showcase build calls the local backend and local widget gateway directly from the browser, with the API base URL and manifest URL coming from runtime configuration.
Cross-origin requests use the bearer session fallback with an in-memory session reference, and `LOCAL_BACKEND_ALLOWED_ORIGINS` must include the GitHub Pages origin.

## Run locally

Use [workspace-commands.md](../../../docs/workspace-commands.md) for the full serve, build, test and cleanup command catalog.
Start the local backend on `4400`, the local widget gateway on `4300`, showcase on `4200` and selected widget dev servers in separate terminals.
The host runs on `4200`, and each widget dev server uses the port in its `rspack.config.ts` and manifest entry.
A widget's `serve` target depends on `showcase:serve`, so `npx nx serve widgets-send-message` also starts the host.
Serving the host alone renders the design system shell, but widget slots report remote load errors until remotes or the local widget host are served.
`.devcontainer/devcontainer.json` forwards only the fixed workspace ports `4200`, `4300`, `4400`, `4500` and `4600`.
Widget dev server ports stay container-internal and are reached through the gateway on `4300`, including standalone previews at `http://localhost:4300/widgets/<container>/`.
Run `npm run stop:local` before `npm run test:visual` when backend code, seeds, compositions or widget inventory changed.

## Validation

Run lint and build for the host and the affected remotes:

```sh
npx nx run-many -t lint -p widgets-showcase-console,showcase --skip-nx-cache
npx nx run-many -t build -p widgets-showcase-console,showcase --skip-nx-cache
```

Confirm the host loads metadata and widgets from the manifest and each remote build emits `remoteEntry.js` with its exposed modules.
For deployed catalogue discovery, run `npm run test:release`, which loads immutable versioned assets through `GET /api/catalogues/development` and proves promotion, rollback, unavailable placeholders, only-used-widget loading and failed-remote isolation with retry without rebuilding the host.
For core grid state persistence, action broadcast, and relay behaviour, see [tests/widgets/core-grid.spec.ts](../../../tests/widgets/core-grid.spec.ts).
