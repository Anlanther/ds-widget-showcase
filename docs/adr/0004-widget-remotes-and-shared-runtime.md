# ADR 0004: Widget Remotes and Shared Runtime

## Status

Accepted

## Date

2026-12-20

## Scope

- `widget`
- `showcase`
- `design-system`
- `shared-state`

## Context

Showcase widgets were previously packaged as libraries compiled into the host application.
The goal is for each widget to be independently buildable and deployable while showcase discovers and renders it without static imports or a central widget registry.
Module Federation can also bundle separate copies of Angular, RxJS, design system services, and shared state in the host and each remote, which would create multiple `DsDesignSystemService` and `SharedStateService` instances so host theme changes and seeded state would not reach remote widgets.
The workspace needed one shared runtime contract across the host and all widget remotes.

## Decision

### Module Federation remotes

- Package each showcase widget as an Angular Module Federation remote under `apps/widgets/<widget-name>` with Nx project name `widgets-<widget-name>`.
- Each remote exposes `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<widget-name>.metadata.ts`, and builds emit `remoteEntry.js` to `dist/apps/widgets/<widget-name>/browser`.
- Showcase fetches `apps/showcase/public/module-federation.manifest.json` at startup, registers each remote container, and loads widget components and metadata through `loadRemote`.
- Widget types are plain strings discovered at runtime instead of a static kind list in the host, and no static imports of widget components or central widget list exist in showcase.
- Each remote provides a standalone preview shell for isolated development, and widget federation configs stay shared through helper modules in `tools/module-federation`.

### Shared runtime singletons

- Define `createSharedConfig()` in `tools/module-federation/shared.ts` and use it from the host and every widget remote.
- Mark Angular, RxJS, `tslib`, `@shared-state/shared-state`, every `@design-system/*` package, and shared widget and service libraries as shared singletons with the `loaded-first` share strategy.
- Put generic shared state services and widget contracts in `@shared-state/shared-state` so the host and remotes resolve the same module identity.
- Add new cross-remote singleton packages to `createSharedConfig()` when they are introduced.
- Supply Rspack federation overrides through `tools/module-federation/rspack.ts`, including `publicPath: "auto"` and the dev-server client policy for remotes.

## Alternatives considered

- **Keep widgets as libraries compiled into showcase** - rejected because widgets would share one host build and could not be deployed independently.
- **Use iframe micro-frontends** - rejected because host-widget styling, shared design system singletons, and typed inputs would be harder to keep consistent.
- **Bundle all widgets into one remote** - rejected because one deployment would still couple unrelated widget releases.
- **Use lazy host routes per widget** - rejected because routes would require host changes and static widget mappings for each new widget.
- **Use a runtime module loader outside Module Federation** - rejected because Module Federation already provides container loading, sharing, and Rspack integration.
- **Let each remote bundle its own runtime** - rejected because it duplicates code and breaks singleton service identity.
- **Share only Angular and RxJS** - rejected because design system and shared state services would still be duplicated.
- **Use strict version sharing** - rejected because the workspace builds host and remotes from the same source and strict matching adds friction during local development.
- **Use a custom event bus instead of shared module identity** - rejected because it bypasses typed services and still duplicates runtime state.
- **Put shared services in showcase and import them from remotes** - rejected because it creates a reverse dependency from remotes to the host application.

## Consequences

### Positive

- Adding a widget remote requires only manifest discovery and no host component import.
- Theme, colour scheme, density, and token changes made in the host update remote widgets without remote providers, and host-seeded widget state is available to every remote through one `SharedStateService` instance.
- Remotes inherit host document CSS variables and `data-ds-*` attributes because they render inside the host page.

### Negative

- The host must handle remote loading, resolved, and error states with retry.
- Each widget must define metadata and a standalone preview.
- Serving showcase alone leaves widget slots unavailable until remotes or the local widget host run.
- Any new cross-remote singleton package must be added to `createSharedConfig()` and the shared workspace graph.

### Neutral

- Standalone remote previews still bootstrap their own singleton instances with default providers.
- Widget federation configuration remains shared through `tools/module-federation`.

## References

- [module-federation.md](../../apps/showcase/docs/module-federation.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [widget-metadata.md](../../libs/shared-state/docs/widget-metadata.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [design-system-development.md](../design-system-development.md)
- `tools/module-federation/shared.ts`
- `tools/module-federation/rspack.ts`
