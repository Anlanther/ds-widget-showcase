# Date Handling Instructions

Applies to all date and time values in `apps/`, `libs/`, `tools/`, `tests/`, and `reference-components/`.

- Use `DateService` from `@date-service/date-service` for all date and time logic: creation, parsing, validation, formatting, comparison, arithmetic, timestamps, ranges, business days, tenors, schedules, and day counts.
- Do not use `new Date()`, `Date.now()`, `Date.parse()`, `Date.UTC()`, `Intl.DateTimeFormat`, native date formatting methods such as `toISOString()`, `toLocaleDateString()`, or `toLocaleTimeString()`, or direct `luxon` imports outside `libs/date-service`.
- Use `DateService.nowMillis()` for numeric epoch millisecond timestamps and `DateService.nowISO()` or `DateService.toISOString()` for UTC ISO timestamps ending in `Z`.
- Parse and validate date values with `DateService.parse()` and `DateService.isValid()`.
- Format templates with `dsDate` from `@design-system/pipes`; Angular `DatePipe` is allowed only in component templates, never in TypeScript logic.
- Add any missing date helper to `libs/date-service` public API and its docs instead of implementing date logic locally.
- For AG Grid date and datetime columns, use `kinds: "date" | "datetime"` with the `@widget-kit/grid` built-in rules and handle date filter values through `DateService` in the domain service.
- `DateFilterModule` and `agDateColumnFilter` are AG Grid filter configuration names and remain valid; route their date values through `DateService`.
- Node `.mjs` tooling imports `DateService` from `tools/date-service.mjs`, which builds the Node entry when missing; rerun `npx nx run date-service:node-build` after changing date service sources.
- Static pages receive preformatted date display strings from their publisher instead of formatting dates in HTML.
- `setTimeout` and `setInterval` timers are duration APIs and are not covered by this rule.
- `libs/date-service/**` is the only source-level exemption for direct Luxon and native Date usage.

Run lint and verify no native date usage remains outside `libs/date-service`:

```sh
npx nx run-many -t lint
rg -n "new Date|Date\.now|Date\.parse|Date\.UTC|DatePipe|from \"luxon\"|from 'luxon'|\|\s*date\s*:" apps libs tools tests reference-components --glob '!libs/date-service/**'
```
