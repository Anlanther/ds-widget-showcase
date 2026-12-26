# Portfolio Exposure

`portfolio-exposure` is the exposure subscriber of the `portfolio-exposure` project.
It renders the shared `WkInstrumentPanel` from `@widget-kit/instrument`, which subscribes to `research.instrument-selected.v1` with the widget's `widgetHostIdentity(this.host)` and exposes `selectedInstrumentId` to the widget.
The widget resolves the identifier through `@portfolio-service/portfolio-service` with `resource()` and `firstValueFrom(...)`.

## Behavior

- A newly mounted widget shows the shared `No instrument selected` state until a selection message arrives; the channel bus has no replay.
- A valid payload loads the matching exposure and shows instrument name, weight percent, portfolio name, market value, and currency.
- An invalid payload is ignored by the shared panel.
- An unsupported or missing exposure shows an explicit `No portfolio exposure` content state without blocking other placements.
- Loading and error retry states come from the shared panel; the retry action reloads the domain resource.
- Selection state is transient and isolated per component instance; nothing is persisted or replayed.
- The widget works in both the research workspace and the private Portfolio Desk app; private app channels keep selections from crossing between the two apps.
- The local mock access rules hide `portfolio-exposure` for the viewer persona in the research workspace and hide the Portfolio Desk app from viewers.

## Capability metadata

`portfolio-exposure.metadata.ts` declares `publishes: []` and `subscribes: ["research.instrument-selected.v1"]`.
Composition validation checks this subscription against the candidate widget catalogue before saving a workflow.

## Test IDs

`pfexpo-root`, `pfexpo-empty`, `pfexpo-loading`, `pfexpo-error`, `pfexpo-retry`, `pfexpo-exposure`, `pfexpo-instrument`, `pfexpo-weight`, `pfexpo-portfolio`, `pfexpo-value`, and `pfexpo-missing`.

## Key paths

- `src/app/portfolio-exposure.ts` - host identity mapping, selected-instrument state, resource loading, and retry.
- `src/app/portfolio-exposure.html` - framed widget template, shared `wk-instrument-panel` binding, and exposure card.
- `@widget-kit/instrument` - shared instrument-selection subscription, empty, loading and error shell; `portfolio-exposure` is a recorded cross-domain supported consumer.
- `src/app/constants/portfolio-exposure.constants.ts` - no-selection message.
- `src/app/constants/portfolio-exposure.metadata.ts` - widget metadata and capabilities.
