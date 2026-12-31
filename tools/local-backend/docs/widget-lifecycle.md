# Widget Lifecycle Directory

The `widget-lifecycle/` directory owns widget usage tracking, widget reference checks and the joined widget lifecycle report for the local backend.

## Purpose

- Track host-side widget usage events per environment and widget type.
- Resolve widget references from releases, catalogue entries, compositions and saved placements.
- Report widgets with blocking compositions or saved placements before retirement.
- Serve the authenticated widget lifecycle report and widget usage event routes.

## Modules

- [widget-usage-state.mjs](../widget-lifecycle/widget-usage-state.mjs) defines usage events, ensures and normalizes usage state, records and resets usage and exposes public usage records.
- [widget-references.mjs](../widget-lifecycle/widget-references.mjs) finds catalogue entries, composition references and saved placements, and computes retirement blockers.
- [widget-lifecycle-report.mjs](../widget-lifecycle/widget-lifecycle-report.mjs) assembles the widget lifecycle report from inventory, domain groups, project ownership, lifecycle records, releases, compositions, saved placements and usage.
- [widget-lifecycle-routes.mjs](../widget-lifecycle/widget-lifecycle-routes.mjs) serves `GET /api/widget-lifecycle` and `POST /api/widget-usage`.

## Tests

- [widget-usage-state.test.mjs](../widget-lifecycle/widget-usage-state.test.mjs) covers usage event recording, normalization and reset.
- [widget-references.test.mjs](../widget-lifecycle/widget-references.test.mjs) covers composition, placement and retirement blocker references.
- [widget-lifecycle-report.test.mjs](../widget-lifecycle/widget-lifecycle-report.test.mjs) covers lifecycle report assembly.

## Boundaries

- [widget-lifecycle.mjs](../widget-lifecycle.mjs) is the facade over usage state and report construction.
- Lifecycle records live in `configuration/widgets/<widget-type>.json` and are not persisted in backend state.
- Usage state is normalized and seeded with the rest of the backend state through [state/state-normalization.mjs](../state/state-normalization.mjs) and [state/state-store.mjs](../state/state-store.mjs).
