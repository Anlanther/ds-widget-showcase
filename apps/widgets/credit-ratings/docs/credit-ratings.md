# Credit Ratings

`credit-ratings` is the ratings subscriber of the `issuer-research` project.
It subscribes to `research.instrument-selected.v1` with `injectInterop(widgetHostIdentity(this.host))` and resolves the identifier through `@research-service/research-service` with `resource()` and `firstValueFrom(...)`.

## Behavior

- A newly mounted widget shows `No instrument selected.` until a selection message arrives; the channel bus has no replay.
- A valid payload loads the matching credit rating and shows issuer name, rating, outlook, agency, and update date.
- An invalid payload is ignored.
- An unsupported or missing rating shows an explicit `No credit rating` state without blocking other placements.
- Errors show a retry state; loading shows a loading state.
- Selection state is transient and isolated per component instance; nothing is persisted or replayed.
- The widget checks access through the host: local mock access rules hide `credit-ratings` for the viewer persona in the research workspace, so the widget and its data are not mounted for restricted users.

## Capability metadata

`credit-ratings.metadata.ts` declares `publishes: []` and `subscribes: ["research.instrument-selected.v1"]`.
Composition validation checks this subscription against the candidate widget catalogue before saving a workflow.

## Test IDs

`credrat-root`, `credrat-empty`, `credrat-loading`, `credrat-error`, `credrat-retry`, `credrat-card`, `credrat-instrument`, `credrat-rating`, `credrat-outlook`, `credrat-agency`, and `credrat-missing`.

## Key paths

- `src/app/credit-ratings.ts` - subscription, resource loading, and state.
- `src/app/credit-ratings.html` - framed widget template and rating card.
- `src/app/constants/credit-ratings.constants.ts` - no-selection message.
- `src/app/constants/credit-ratings.metadata.ts` - widget metadata and capabilities.
