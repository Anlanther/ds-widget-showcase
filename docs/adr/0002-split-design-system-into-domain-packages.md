# ADR 0002: Split the Design System into Domain Packages

## Status

Accepted

## Date

2026-12-18

## Scope

- `design-system`
- `release`

## Context

The original `libs/design-system/ui` package grew to hold every component family in one library.
Frequent contributions to separate component families risked ownership conflicts, long builds, and coupled releases.
The split was discussed as a way to give each component family its own package, build, documentation, and release boundary.

## Decision

Split the Angular design system into domain-focused Nx libraries under `libs/design-system/`.
`@design-system/ui` owns the provider, service, density directive, and foundational primitives.
Separate packages own navigation, forms, overlays, layout, data, disclosure, and pickers.
Each package has its own `project.json`, `package.json`, `ng-package.json`, `src/index.ts`, `README.md`, and `docs/` folder.
Components are imported from the package that owns them, never through deep source imports.
Create a new component package when a family needs independent ownership or build boundaries instead of adding secondary entry points.

## Alternatives considered

- **Keep one `@design-system/ui` library** - rejected because ownership, build size, and release coupling would worsen as families grow.
- **Use secondary entry points inside `@design-system/ui`** - rejected because entry points still share one package version, release, and build boundary.
- **One library per component** - rejected because it would fragment closely related components and add excessive project overhead.
- **Split only at release time with multiple builds from one library** - rejected because it does not give teams independent source ownership.

## Consequences

- Every component family has independent Nx projects, build targets, and package names.
- The workspace has more projects and `tsconfig.base.json` aliases to maintain.
- Cross-package dependencies must be declared in each package `package.json` and `ng-package.json`.
- Package-specific documentation and indexes live under each library.
- The split produced seven new component libraries in addition to the core package.

## References

- [design-system.md](../design-system.md)
- [design-system-development.md](../design-system-development.md)
- [libs/design-system/ui/docs/design-system-components.md](../../libs/design-system/ui/docs/design-system-components.md)
- Thread "Split design system UI lib into entry points"
