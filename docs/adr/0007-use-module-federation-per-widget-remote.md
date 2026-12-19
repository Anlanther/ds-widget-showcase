# ADR 0007: Use Module Federation per Widget Remote

## Status

Accepted

## Date

2026-12-18

## Scope

- `widget`
- `showcase`

## Context

Showcase widgets were previously packaged as libraries compiled into the host application.
The goal is for each widget to be independently buildable and deployable while showcase discovers and renders it without static imports or a central widget registry.
The design was debated in threads that first moved widgets into libraries, then into `apps/widgets` as federated remotes, and finally reflected on the overall architecture.

## Decision

Package each showcase widget as an Angular Module Federation remote under `apps/widgets/<widget-name>` with Nx project name `widgets-<widget-name>`.
Each remote exposes `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<widget-name>.metadata.ts`.
Builds emit `remoteEntry.js` to `dist/apps/widgets/<widget-name>/browser`.
The showcase host fetches `apps/showcase/public/module-federation.manifest.json` at startup, registers each remote container, and loads widget components and metadata through `loadRemote`.
Widget types are plain strings discovered at runtime instead of a static kind list in the host.
Each remote also provides a standalone preview shell for isolated development.
No static imports of widget components and no central widget list exist in showcase.

## Alternatives considered

- **Keep widgets as libraries compiled into showcase** - rejected because widgets would share one host build and could not be deployed independently.
- **Use iframe micro-frontends** - rejected because host-widget styling, shared design system singletons, and typed inputs would be harder to keep consistent.
- **Bundle all widgets into one remote** - rejected because one deployment would still couple unrelated widget releases.
- **Use lazy host routes per widget** - rejected because routes would require host changes and static widget mappings for each new widget.
- **Use a runtime module loader outside Module Federation** - rejected because Module Federation already provides container loading, sharing, and Rspack integration.

## Consequences

- Adding a widget remote requires only manifest discovery and no host component import.
- The host must handle remote loading, resolved, and error states with retry.
- Each widget must define metadata and a standalone preview.
- Serving showcase alone leaves widget slots unavailable until remotes or the local widget host run.
- Widget federation configs stay shared through helper modules in `tools/module-federation`.

## References

- [module-federation.md](../../apps/showcase/docs/module-federation.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [widget-metadata.md](../../libs/shared-state/docs/widget-metadata.md)
- Thread "Move widgets to apps/widgets as federated remotes"
- Thread "Extract showcase widgets into libraries"
