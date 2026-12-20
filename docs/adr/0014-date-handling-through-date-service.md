# ADR 0014: Date Handling Through the Date Service

## Status

Accepted

## Date

2026-12-21

## Scope

- `date-service`
- `design-system`
- `showcase`
- `widgets`
- `widget-kit`
- `shared-state`
- `services`
- `local-backend`
- `tooling`
- `deployment`
- `tests`

## Context

Date and time handling was fragmented across the workspace.
Application and library code used native `Date` APIs such as `new Date()`, `Date.now()`, `Date.parse()`, and `new Date().toISOString()`.
Some components formatted dates with Angular `DatePipe` in templates, while the grid toolkit and mock services used native Date parsing and locale formatting.
The picker components already used `@date-service/date-service`, but other packages that handle timestamps, date filters, and date columns did not.
Node tooling under `tools/` also used `Date.now()` and `new Date().toISOString()` for OAuth expiry, deployment timestamps, deployment tags, and static GitHub Pages formatting.
That duplication produced inconsistent timestamp formats, repeated date parsing choices, and no single place to guarantee behavior across browsers, widgets, shared libraries, and tooling.
`DateService` already covered calendar operations, comparison, formatting, business days, tenors, schedules, and day counts, but missing timestamp and locale-formatting helpers forced callers back to native APIs.

## Decision

### Single date API

- All date and time logic in `apps/`, `libs/`, `tools/`, `tests/`, and `reference-components/` uses `DateService` from `@date-service/date-service`.
- Do not use native Date creation, parsing, comparison, or formatting in TypeScript, including `new Date()`, `Date.now()`, `Date.parse()`, `Date.UTC()`, `Intl.DateTimeFormat`, `toISOString()`, `toLocaleDateString()`, and `toLocaleTimeString()`.
- Do not import `luxon` directly outside `libs/date-service`.
- Add any missing date helper to `libs/date-service` instead of implementing date logic in feature code.
- Keep timer APIs such as `setTimeout` and `setInterval` outside this rule because they represent durations rather than date values.
- Keep AG Grid module and filter names such as `DateFilterModule` and `agDateColumnFilter`; their date values flow through `DateService`-backed domain logic.

### Timestamps and formatting helpers

- Add `toISOString(value)` to return UTC ISO 8601 strings with a trailing `Z`, matching the existing fixture and `new Date().toISOString()` contract.
- Add `nowMillis()` and `nowISO()` helpers for current timestamps.
- Add `toLocaleDateString()` and `toLocaleTimeString()` helpers for date-only and time-only locale formatting.
- Keep `toISO()` behavior as-is and document the difference between local-offset `toISO()` and UTC `toISOString()`.

### Shared template formatting pipe

- Introduce `@design-system/pipes` in `libs/design-system/pipes` with `DsDatePipe` (`dsDate`).
- The pipe delegates all formatting to `DateService.format` and accepts Luxon format tokens plus optional zone and locale options.
- Use `dsDate` for existing notification and message timestamp templates.
- Keep Angular `DatePipe` permitted in component templates only, as a template-only formatting exception; do not use `DatePipe` for date logic in TypeScript.

### Tooling and test migration

- Add a Node build target for `date-service` that emits a CommonJS entry under `dist/libs/date-service-node/` for `.mjs` tooling.
- Import `DateService` in Node tools through `tools/date-service.mjs` and not through duplicated date helpers.
- Precompute the GitHub Pages deployed-at display string in the publisher using `DateService`, and remove date formatting from the static landing page.
- Update local backend session and OAuth expiry timestamps, deployment tags, deployment metadata, and Playwright polling deadlines to use `DateService`.
- Ensure publish workflows build the date service Node output before running deployment scripts.

### Enforcement and guidance

- Enforce the TypeScript restrictions through `eslint.config.mjs` with restricted imports and syntax selectors, while exempting `libs/date-service/**`.
- Add root lint coverage for tooling, tests, and reference components that Nx project lint targets do not include.
- Add `.github/instructions/dates-instructions.md` and reference it from `AGENTS.md`, `.github/copilot-instructions.md`, and Angular instructions.
- Update the design-system, widget, widget-kit, state, mock-service, and grid guidance to route date behavior through `DateService` and `dsDate`.

## Alternatives considered

- **Allow native `Date` and Luxon directly** - rejected because callers make inconsistent parsing, timezone, and timestamp choices, and the workspace already maintains a Luxon wrapper with explicit conventions.
- **Require only feature code to use `DateService` and exempt tooling** - rejected because deployment tags, deployment timestamps, OAuth expiry, and test polling would still duplicate native date behavior.
- **Keep Angular `DatePipe` in templates only** - accepted as a narrow template-only exception because it has no imperative date logic, while new date formatting is backed by `DateService` through `dsDate`.
- **Replace template formatting with component methods instead of a shared pipe** - rejected because shared template formatting is reusable and belongs in a design system pipe library.
- **Put `DsDatePipe` in `@design-system/ui`** - rejected because a separate pipe library keeps the date service dependency isolated and follows the one-library-per-family design system boundary.
- **Make `nowISO()` use local-offset ISO output** - rejected because existing fixtures and `new Date().toISOString()` use UTC strings with a trailing `Z`.
- **Add no lint enforcement** - rejected because a documented rule without automated checks would regress as new components and tools are added.

## Consequences

### Positive

- Date parsing, formatting, comparison, timestamps, and financial date calculations have one implementation and one set of conventions.
- Application code, widgets, shared libraries, mock services, grids, tooling, and tests emit consistent UTC timestamps for persisted ISO fields and epoch milliseconds for numeric timestamp fields.
- `DateService` grows the helpers needed by the workspace, including current timestamps and locale date/time formatting.
- Template date formatting can use `dsDate` backed by `DateService`, while Angular `DatePipe` remains available for simple template-only cases.
- Lint and CI checks prevent native Date and direct Luxon usage from returning to migrated TypeScript code.

### Negative

- Node tooling now depends on a generated `date-service-node` build output, so local tool execution and publish jobs must build it before running.
- Developers must add missing date helpers to `libs/date-service` instead of using native Date APIs inline.
- The shared runtime and several publishable libraries gain a dependency on `@date-service/date-service` and its `luxon` peer dependency.
- Template formatting may change slightly in locale output when migrating from `DatePipe` to `dsDate`, requiring visual snapshot review.

### Neutral

- `DateFilterModule` and `agDateColumnFilter` remain valid AG Grid filter names; only the date value logic moves to `DateService`.
- `reference-components` and `tests` are included in the migration; if a new reference directory is added outside the Nx project graph, the root lint target must include it.

## References

- [Date Service](../../libs/date-service/docs/date-service.md)
- [Design System](../design-system.md)
- [Workspace](../workspace.md)
- [Deployment](../deployment.md)
- [ADR 0002: Design System Packages, Tokens, and Styling](./0002-design-system-packages-tokens-and-styling.md)
- [ADR 0004: Widget Remotes and Shared Runtime](./0004-widget-remotes-and-shared-runtime.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
- [date-service source](../../libs/date-service/src/lib/date-service.ts)
- [dsDate pipe source](../../libs/design-system/pipes/src/lib/date/date.pipe.ts)
- [ESLint configuration](../../eslint.config.mjs)
