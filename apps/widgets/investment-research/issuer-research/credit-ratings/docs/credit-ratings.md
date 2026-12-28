# Credit Ratings

`credit-ratings` is the ratings subscriber of the `issuer-research` project.
It renders the shared `WkInstrumentPanel` from `@widget-kit/instrument`, which subscribes to `research.instrument-selected.v1` with the widget's `widgetHostIdentity(this.host)` and exposes `selectedInstrumentId` to the widget.
The widget resolves the identifier through `@research-service/research-service` with `resource()` and `firstValueFrom(...)`.

## Behavior

- A newly mounted widget shows the shared `No instrument selected` state until a selection message arrives; the channel bus has no replay.
- A valid payload loads the matching credit rating and shows issuer name, rating, outlook, agency, and update date.
- An invalid payload is ignored by the shared panel.
- An unsupported or missing rating shows an explicit `No credit rating` content state without blocking other placements.
- Loading and error retry states come from the shared panel; the retry action reloads the domain resource.
- Selection state is transient and isolated per component instance; nothing is persisted or replayed.
- The widget checks access through the host: local mock access rules hide `credit-ratings` for the viewer persona in the research workspace, so the widget and its data are not mounted for restricted users.

## Capability metadata

`credit-ratings.metadata.ts` declares `publishes: []` and `subscribes: ["research.instrument-selected.v1"]`.
Composition validation checks this subscription against the candidate widget catalogue before saving a workflow.

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `CreditRatings` with `WidgetStoryHost` from `@workspace/storybook`.
[credit-ratings.mocks.ts](../storybook/credit-ratings.mocks.ts) owns Credit Ratings story args, frame presets, and the `credit-ratings.host.onAction` Actions spy.
[credit-ratings.stories.ts](../storybook/credit-ratings.stories.ts) surfaces the widget under `Widgets/Investment Research/Issuer Research/Credit Ratings` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, and `MobileViewport` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so the shared instrument panel states can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory, so the widget shows its `No instrument selected` state until a selection message is published in the story canvas.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Test IDs

`credrat-root`, `credrat-empty`, `credrat-loading`, `credrat-error`, `credrat-retry`, `credrat-card`, `credrat-instrument`, `credrat-rating`, `credrat-outlook`, `credrat-agency`, and `credrat-missing`.

## Key paths

- `src/app/credit-ratings.ts` - host identity mapping, selected-instrument state, resource loading, and retry.
- `src/app/credit-ratings.html` - framed widget template, shared `wk-instrument-panel` binding, and rating card.
- `@widget-kit/instrument` - shared instrument-selection subscription, empty, loading and error shell owned by `issuer-research` and recorded in its `sharedPackages` registry entry.
- `src/app/constants/credit-ratings.constants.ts` - no-selection message.
- `src/app/constants/credit-ratings.metadata.ts` - widget metadata and capabilities.
