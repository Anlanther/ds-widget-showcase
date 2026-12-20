# ADR 0003: Workspace Dependency Boundaries

## Status

Accepted

## Date

2026-12-20

## Scope

- `design-system`
- `widget`
- `widget-kit`
- `showcase`
- `services`
- `workspace`

## Context

Splitting the design system into packages and widget remotes into independent applications and libraries increases the risk of cycles, deep imports, and application code leaking into libraries.
Conventions alone are easy to bypass when many packages depend on `@design-system/*`, `@shared-state/shared-state`, service libraries, and widget-kit libraries.
The previous `type:widget` tag was shared by widget remotes and `libs/widget-frame`, so the Nx module boundary rules allowed one widget to depend on another.
The workspace needed automated dependency rules that fail lint when violated.

## Decision

- Enforce dependency direction with Nx project tags and `@nx/enforce-module-boundaries` in `eslint.config.mjs`.
- Tag projects by type (`type:tokens`, `type:icons`, `type:ui`, `type:styles`, `type:widget-remote`, `type:widget-lib`, `type:app`) and scope (`scope:design-system`, `scope:widgets`, `scope:showcase`).
- Split `type:widget` into `type:widget-remote` for `apps/widgets/*` and `type:widget-lib` for `libs/widget-frame` and `libs/widget-kit/**`, and update the widget generator and project templates to assign `type:widget-remote` to new remotes.
- Component packages import each other by package name through `tsconfig.base.json` aliases and declare dependencies in their `package.json`.
- Each package exposes a public API through `src/index.ts` and forbids deep imports into another package's source files.
- Keep dependency directions one-way:
  - Widget remotes depend on `@widget-kit/*`, `@widget-frame/widget-frame`, `@design-system/*`, `@shared-state/shared-state`, `@<domain>-service/*`, and framework-agnostic utility libraries.
  - Widget-kit libraries depend only on design system packages, `@shared-state/shared-state`, service libraries, other widget-kit libraries, and framework-agnostic utility libraries, and never on showcase, widget remotes, or `@widget-frame/widget-frame`.
  - Service libraries and `@shared-state/shared-state` never depend on design system UI packages, widget-kit, widget remotes, or showcase.
  - Tokens and icons must not import Angular or design system UI code, and design system packages must not import application code.
  - Neither `type:widget-remote` nor `type:widget-lib` may depend on `type:widget-remote` or `type:app`.
- Keep host and widget context at shared widget component boundaries through inputs, outputs, `model()`, and content projection, and use typed `@shared-state/shared-state` channels and generic contracts for cross-widget communication instead of imports between widgets.
- Register shared packages added to Module Federation in `createSharedConfig()`.

## Alternatives considered

- **Rely on code review and convention** - rejected because boundary violations are easy to miss and hard to detect at scale.
- **Use TypeScript project references only** - rejected because references control compilation order but not allowed dependency direction by project type.
- **Use ESLint path patterns without Nx tags** - rejected because tags express allowed graphs declaratively and stay stable as folders move.
- **Allow deep imports for convenience** - rejected because it bypasses public API design and couples packages to internals.
- **Keep one `type:widget` tag for remotes and libraries** - rejected because it allows widget-to-widget imports in the Module Federation boundary configuration.

## Consequences

### Positive

- Lint fails when an import crosses a disallowed type, scope, or layer boundary.
- Widgets and shared widget libraries cannot import showcase or other widget remotes, and shared code can move between libraries without exposing internal source paths.
- Allowed graphs stay declarative and stable as folders move because rules are expressed through project tags.

### Negative

- New packages must define type and scope tags and public entry points.
- Shared packages added to Module Federation must also be registered in `createSharedConfig()`.
- Dependency tables in [design-system-development.md](../design-system-development.md) and the boundary rules in `eslint.config.mjs` must stay aligned.

### Neutral

- The widget generator, generator templates, and related skills describe the split widget tags and allowed dependency directions.

## References

- [design-system-development.md](../design-system-development.md)
- [design-system.md](../design-system.md)
- [shared-widget-components.md](../shared-widget-components.md)
- `eslint.config.mjs`
- `tsconfig.base.json`
- `tools/module-federation/shared.ts`
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [widget-kit-manager skill](../../.agents/skills/widget-kit-manager/SKILL.md)
