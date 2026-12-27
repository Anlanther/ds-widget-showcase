# ADR 0001: Architecture Decisions, Dependency Boundaries, and Date Handling

## Status

Accepted

## Scope

- `repository`
- `workspace`
- `design-system`
- `widget`
- `widget-kit`
- `showcase`
- `services`
- `date-service`
- `tooling`

## Context

The workspace needs recorded rationale for its cross-cutting shape, enforced dependency direction between packages, and one date and time API.
Decisions also span dates and timestamps in apps, libraries, tools, and tests, where native Date APIs produce inconsistent formats and timezone choices.
This record consolidates the decision process, workspace boundaries, and date handling into one place.

## Decision

### Decision records

- Record significant technical decisions in `docs/adr/` as numbered records following the `adr-creator` skill format, numbering records sequentially with four-digit prefixes.
- Keep one record per decision area, and update or merge related records when a later decision changes the same area instead of accumulating overlapping or superseded records.
- Update the `## ADR` group in [../index.md](../index.md) whenever records change.

### Workspace dependency boundaries

- Enforce dependency direction with Nx project tags and `@nx/enforce-module-boundaries` in `eslint.config.mjs`.
- Tag projects by type (`type:tokens`, `type:icons`, `type:ui`, `type:styles`, `type:widget-remote`, `type:widget-lib`, `type:app`, `type:util`) and scope (`scope:design-system`, `scope:widgets`, `scope:showcase`).
- Keep `type:widget-remote` for `apps/widgets/*` and `type:widget-lib` for `libs/widget-frame` and `libs/widget-kit/**` so remotes and libraries cannot import each other.
- Import packages by name through `tsconfig.base.json` aliases, expose public APIs through `src/index.ts`, and forbid deep imports into another package's source.
- Keep dependency directions one-way:
  - Widget remotes depend on `@widget-kit/*`, `@widget-frame/widget-frame`, `@design-system/*`, `@shared-state/shared-state`, `@<domain>-service/*`, and framework-agnostic utility libraries.
  - Widget-kit libraries depend only on design system packages, `@shared-state/shared-state`, service libraries, other widget-kit libraries, and framework-agnostic utility libraries, and never on showcase, widget remotes, or `@widget-frame/widget-frame`.
  - Service libraries and `@shared-state/shared-state` never depend on design system UI packages, widget-kit, widget remotes, or showcase.
  - Tokens and icons must not import Angular or design system UI code, and design system packages must not import application code.
  - Neither `type:widget-remote` nor `type:widget-lib` may depend on `type:widget-remote` or `type:app`.
- Keep host and widget context at shared widget component boundaries through inputs, outputs, `model()`, and content projection, and use typed shared channels and contracts instead of widget-to-widget imports.
- Register shared packages added to Module Federation in `createSharedConfig()`.

### Date handling

- Route all date and time logic in `apps/`, `libs/`, `tools/`, `tests/`, and `reference-components/` through `DateService` from `@date-service/date-service`.
- Do not use native Date creation, parsing, comparison, formatting, or `Intl.DateTimeFormat` in TypeScript, and do not import `luxon` outside `libs/date-service`.
- Add missing date helpers to `libs/date-service`; keep timer APIs such as `setTimeout` and `setInterval` outside the rule.
- Provide `toISOString(value)` (UTC with trailing `Z`), `nowMillis()`, `nowISO()`, `toLocaleDateString()`, and `toLocaleTimeString()`, and keep the local-offset `toISO()` distinction documented.
- Format templates through `DsDatePipe` (`dsDate`) from `@design-system/pipes` backed by `DateService`; Angular `DatePipe` is permitted in templates only.
- Emit a Node CommonJS build of `date-service` for `.mjs` tooling and import it through `tools/date-service.mjs`; build it before running publish and deployment scripts.
- Enforce the TypeScript restrictions with ESLint syntax and import rules exempting `libs/date-service/**`, and keep the root lint target covering tooling, tests, and reference components.
- Follow `.github/instructions/dates-instructions.md` for date work.

## Alternatives considered

- **Keep decisions only in implementation docs or commit messages** - rejected because implementation docs drift and rejected alternatives would not be retained.
- **Rely on review alone for dependency direction** - rejected because boundary violations are easy to miss and hard to detect at scale.
- **Use ESLint path patterns without Nx tags** - rejected because tags express allowed graphs declaratively and stay stable as folders move.
- **Allow deep imports** - rejected because they bypass public APIs and couple packages to internals.
- **Allow native Date and Luxon directly** - rejected because callers make inconsistent parsing, timezone, and timestamp choices.
- **Require `DateService` only in feature code** - rejected because tooling, deployment tags, OAuth expiry, and test polling would still duplicate native date behavior.
- **Put `DsDatePipe` in `@design-system/ui`** - rejected because a separate pipe library isolates the date service dependency.

## Consequences

- Lint fails on disallowed dependency edges, deep imports, and native Date usage, and new packages must define tags and public entry points.
- New shared Module Federation packages must be registered in `createSharedConfig()`.
- Dates format and persist consistently across apps, widgets, libraries, tooling, and tests, while `DateService` grows the helpers the workspace needs.
- Node tooling depends on the generated `date-service-node` build output.

## References

- [design-system.md](../design-system.md)
- [design-system-development.md](../design-system-development.md)
- [shared-widget-components.md](../shared-widget-components.md)
- [workspace.md](../workspace.md)
- [date-service.md](../../libs/date-service/docs/date-service.md)
- [dates-instructions.md](../../.github/instructions/dates-instructions.md)
- [adr-creator skill](../../.agents/skills/adr-creator/SKILL.md)
- `eslint.config.mjs`
- `tsconfig.base.json`
- `tools/module-federation/shared.ts`
