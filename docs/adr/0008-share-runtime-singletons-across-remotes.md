# ADR 0008: Share Runtime Singletons Across Remotes

## Status

Accepted

## Date

2026-12-18

## Scope

- `widget`
- `showcase`
- `design-system`
- `shared-state`

## Context

Module Federation can bundle separate copies of Angular, RxJS, design system services, and shared state in the host and each remote.
Separate copies would create multiple `DsDesignSystemService` and `SharedStateService` instances, so host theme changes and seeded state would not reach remote widgets.
The workspace needed one shared runtime contract across the host and all widget remotes.

## Decision

Define `createSharedConfig()` in `tools/module-federation/shared.ts` and use it from the host and every widget remote.
Mark Angular, RxJS, `tslib`, `@shared-state/shared-state`, and every `@design-system/*` package as shared singletons with the `loaded-first` share strategy.
Put generic shared state services and widget contracts in `@shared-state/shared-state` so the host and remotes resolve the same module identity.
Add new `@design-system/<domain>` packages to `createSharedConfig()` when they are introduced.
Supply Rspack federation overrides through `tools/module-federation/rspack.ts`, including `publicPath: "auto"` and the dev-server client policy for remotes.

## Alternatives considered

- **Let each remote bundle its own runtime** - rejected because it duplicates code and breaks singleton service identity.
- **Share only Angular and RxJS** - rejected because design system and shared state services would still be duplicated.
- **Use strict version sharing** - rejected because the workspace builds host and remotes from the same source and strict matching adds friction during local development.
- **Use a custom event bus instead of shared module identity** - rejected because it bypasses typed services and still duplicates runtime state.
- **Put shared services in showcase and import them from remotes** - rejected because it creates a reverse dependency from remotes to the host application.

## Consequences

- Theme, color scheme, density, and token changes made in the host update remote widgets without remote providers.
- Host-seeded widget state is available to every remote through one `SharedStateService` instance.
- Any new cross-remote singleton package must be added to `createSharedConfig()` and the shared workspace graph.
- Standalone remote previews still bootstrap their own singleton instances with default providers.
- Remotes inherit host document CSS variables and `data-ds-*` attributes because they render inside the host page.

## References

- [module-federation.md](../../apps/showcase/docs/module-federation.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [design-system-development.md](../design-system-development.md)
- `tools/module-federation/shared.ts`
- `tools/module-federation/rspack.ts`
