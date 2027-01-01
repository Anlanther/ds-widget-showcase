# Runtime and Remote Loading

Use this reference when changing host startup, runtime configuration, manifest or deployed catalogue discovery, remote registration, widget catalogue loading, or host-side loading and error states.

## Surfaces and key paths

| Surface | Read first | Key paths |
| --- | --- | --- |
| Host startup and runtime configuration | `apps/showcase/docs/showcase-project.md`, `apps/showcase/docs/module-federation.md` | `apps/showcase/src/main.ts`, `bootstrap.ts`, `src/app/core/config/runtime-config.ts`, `public/runtime-config.json` |
| Development manifest and deployed catalogue discovery | `apps/showcase/docs/module-federation.md`, `apps/showcase/docs/module-federation-local.md` | `src/app/core/federation/remote-manifest.ts`, `widget-catalog.ts`, `deployed-widget-catalogue.ts` |
| Remote loading and failed-remote isolation | `apps/showcase/docs/module-federation.md`, `docs/loading-states.md`, `apps/showcase/docs/state-management.md` | `src/app/features/workbench/services/remote-widget-loader.ts`, `features/workbench/components/remote-widget/**`, workbench host components |
| Shared runtime and build configuration | `apps/showcase/docs/module-federation-build.md`, `tools/module-federation/shared.ts` | `apps/showcase/module-federation.config.ts`, `rspack.config.ts`; coordinate `widget-manager` and shared package owners |

## Change checklist

- Keep `runtime-config.json` keys, environment overrides and defaults compatible; update `apps/showcase/docs/showcase-project.md` and `apps/showcase/docs/module-federation.md` when they change.
- Keep the local development manifest generated with `npx nx run local-widget-host:sync-manifest`; never hand-edit `apps/showcase/public/module-federation.manifest.json` or `apps/showcase/project.json` `implicitDependencies`.
- Keep the deployed catalogue data-only, access-filtered, origin-restricted and revision-pinned; do not execute remote code or weaken allowed-origin checks in the host.
- Keep widget discovery metadata-driven through `WidgetCatalog`; do not add static widget kinds, mappings or grouping fields to showcase.
- Load only rendered widget remotes and keep unavailable, loading and failed-remote states isolated so sibling widgets and workspaces still work.
- Coordinate the widget contract, `./Widget` and `./Metadata` exposes, `RemoteWidgetLoader` behavior and workbench presentation with `widget-manager`.
- Change `createSharedConfig()` and shared package registration with the shared package owner; keep host and remotes on shared singleton instances.
- Validate `npx nx run-many -t lint,build -p showcase --skip-nx-cache`, affected widget builds, and targeted shell or widget specs; run `npx nx run releases:check` when release or catalogue behavior affects compatibility.

## Boundaries

- `widget-manager` owns widget remote layout, metadata contract and workbench widget presentation.
- `interop-manager` owns message, channel and host command contracts.
- `state-management` owns catalogue loads, remote loading resource state and persistence patterns.
- `release-manager` owns release model, descriptors, environment pointers and deployment workflows.
