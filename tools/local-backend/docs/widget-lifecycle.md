# Widget Lifecycle Directory

The `widget-lifecycle/` directory owns widget usage tracking, widget reference checks and the joined widget lifecycle report for the local backend.

## Purpose

- Track host-side widget usage events per environment and widget type.
- Resolve widget references from releases, catalogue entries and saved placements.
- Report widgets with blocking saved placements before retirement.
- Serve the authenticated widget lifecycle report and widget usage event routes.

## Modules

- [usage-state.mjs](../widget-lifecycle/usage-state.mjs) defines usage events, ensures and normalizes usage state, records and resets usage and exposes public usage records.
- [report.mjs](../widget-lifecycle/report.mjs) finds catalogue entries and saved placements, computes retirement blockers and assembles the widget lifecycle report from inventory, domain groups, project ownership, lifecycle records, releases, saved placements and usage.
- [routes.mjs](../widget-lifecycle/routes.mjs) serves `GET /api/widget-lifecycle` and `POST /api/widget-usage`.

## Tests

- [usage-state.test.mjs](../widget-lifecycle/usage-state.test.mjs) covers usage event recording, normalization and reset.
- [references.test.mjs](../widget-lifecycle/references.test.mjs) covers placement and retirement blocker references.
- [report.test.mjs](../widget-lifecycle/report.test.mjs) covers lifecycle report assembly.

## Boundaries

- Lifecycle records live in `configuration/widgets/<widget-type>.json` and are not persisted in backend state.
- Usage state is normalized and seeded with the rest of the backend state through [state/normalization.mjs](../state/normalization.mjs) and [state/store.mjs](../state/store.mjs).
