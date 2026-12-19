# ADR 0006: Release Design System Packages in a Fixed Group

## Status

Accepted

## Date

2026-12-18

## Scope

- `design-system`
- `release`

## Context

The design system packages depend on each other, for example component packages depend on `@design-system/ui`, `@design-system/tokens`, and `@design-system/icons`.
Independent version numbers could let a component package declare a version range that does not match the token or icon contract it was built against.
The workspace release configuration needed a policy for version alignment and publish ordering.

## Decision

Define one Nx release group named `design-system` with a `fixed` project relationship.
Include the tokens, icons, core UI, and all component packages in the group.
Release all group members with the same version and run the workspace build as the pre-version command.
Give each design system project an `nx-release-publish` target with its package root under `dist/{projectRoot}`.
Configure each project to read its current version from git tags and fall back to the on-disk version.

## Alternatives considered

- **Version each package independently** - rejected because cross-package peers could drift and consumers would need to reconcile compatible versions.
- **Publish one combined package** - rejected because it contradicts the domain package split and loses independent ownership and build boundaries.
- **Publish manually with a release checklist** - rejected because manual ordering and version bumps are error-prone.
- **Use a workspace-wide fixed version for every project including apps** - rejected because only the design system packages form one publishable release unit.

## Consequences

- Design system package versions stay aligned across releases.
- Every release requires building the full design system group.
- Consumers upgrade design system packages together.
- Non-design-system libraries such as `date-service` and mock service packages publish separately.
- Local publishing mirrors the release group and can target the local Verdaccio registry.

## References

- [local-registry.md](../local-registry.md)
- [design-system-development.md](../design-system-development.md)
- `nx.json`
- `libs/design-system/*/project.json`
