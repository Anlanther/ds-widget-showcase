# ADR 0005: Enforce Design System Dependency Boundaries

## Status

Accepted

## Date

2026-12-18

## Scope

- `design-system`
- `widget`
- `showcase`
- `workspace`

## Context

Splitting the design system into multiple packages and widget remotes increases the risk of cycles, deep imports, and application code leaking into libraries.
Conventions alone are easy to bypass, especially when many packages depend on `@design-system/ui`, tokens, and icons.
The workspace needed automated dependency rules that fail lint when violated.

## Decision

Enforce dependency direction with Nx project tags and `@nx/enforce-module-boundaries` in `eslint.config.mjs`.
Tag projects by type (`type:tokens`, `type:icons`, `type:ui`, `type:widget`, `type:app`) and scope (`scope:design-system`, `scope:widgets`, `scope:showcase`).
Component packages import each other by package name through `tsconfig.base.json` aliases and declare dependencies in their `package.json`.
Each package exposes a public API through `src/index.ts` and forbids deep imports into another package's source files.
Tokens and icons must not import Angular or UI code, and design system packages must not import application code.

## Alternatives considered

- **Rely on code review and convention** - rejected because boundary violations are easy to miss and hard to detect at scale.
- **Use TypeScript project references only** - rejected because references control compilation order but not allowed dependency direction by project type.
- **Use ESLint path patterns without Nx tags** - rejected because tags express allowed graphs declaratively and stay stable as folders move.
- **Allow deep imports for convenience** - rejected because it bypasses public API design and couples packages to internals.

## Consequences

- Lint fails when an import crosses a disallowed tag boundary.
- New packages must define type and scope tags and public entry points.
- Shared packages added to Module Federation must also be registered in `createSharedConfig()`.
- Dependency tables in [design-system-development.md](../design-system-development.md) must stay aligned with the ESLint rules.

## References

- [design-system-development.md](../design-system-development.md)
- [design-system.md](../design-system.md)
- `eslint.config.mjs`
- `tsconfig.base.json`
