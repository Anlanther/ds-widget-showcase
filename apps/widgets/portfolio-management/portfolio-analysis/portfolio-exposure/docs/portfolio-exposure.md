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

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `PortfolioExposure` with `WidgetStoryHost` from `@workspace/storybook`.
[portfolio-exposure.mocks.ts](../storybook/portfolio-exposure.mocks.ts) owns Portfolio Exposure story args, frame presets, and the `portfolio-exposure.host.onAction` Actions spy.
[portfolio-exposure.stories.ts](../storybook/portfolio-exposure.stories.ts) surfaces the widget under `Widgets/Portfolio Management/Portfolio Analysis/Portfolio Exposure` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, and `MobileViewport` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so the shared instrument panel states can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory, so the widget shows its `No instrument selected` state until a selection message is published in the story canvas.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Test IDs

`pfexpo-root`, `pfexpo-empty`, `pfexpo-loading`, `pfexpo-error`, `pfexpo-retry`, `pfexpo-exposure`, `pfexpo-instrument`, `pfexpo-weight`, `pfexpo-portfolio`, `pfexpo-value`, and `pfexpo-missing`.

## Key paths

- `src/app/portfolio-exposure.ts` - host identity mapping, selected-instrument state, resource loading, and retry.
- `src/app/portfolio-exposure.html` - framed widget template, shared `wk-instrument-panel` binding, and exposure card.
- `@widget-kit/instrument` - shared instrument-selection subscription, empty, loading and error shell; `portfolio-exposure` is a recorded cross-domain supported consumer.
- `src/app/constants/portfolio-exposure.constants.ts` - no-selection message.
- `src/app/constants/portfolio-exposure.metadata.ts` - widget metadata and capabilities.
