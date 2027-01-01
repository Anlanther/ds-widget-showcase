# Security Search

`security-search` is the publishing widget of the `issuer-research` project.
It loads active mock securities from `@instrument-service/instrument-service` with `resource()` and `firstValueFrom(...)`, filters the loaded list locally, and publishes the selected instrument on the app channel.

## Behavior

- The widget lists synthetic pilot instruments `instrument-001` through `instrument-004` plus the existing mock instruments.
- Selecting an instrument publishes `research.instrument-selected.v1` with payload `{ scheme: "showcase-fixture", instrumentId }`.
- The payload contains only the fixture scheme and instrument identifier; it never carries holdings, ratings, or entitlements.
- The selection note shows the current instrument or `No instrument selected yet.` before any selection.
- A standalone `ds-expansion-panel` titled `Reference data` renders below the selection note; expanding it shows a `ds-table` of static reference fields for the selected instrument, or an empty prompt when nothing is selected.
- Loading, retry, empty-filter, and missing-data states are explicit and do not block other placements.
- The widget owns no persisted state and does not replay the previous selection to newly mounted subscribers.

## Capability metadata

`security-search.metadata.ts` declares `publishes: ["research.instrument-selected.v1"]` and `subscribes: []`.
Interop metadata validation uses this metadata to verify publisher and subscriber links without executing the remote.

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `SecuritySearch` with `WidgetStoryHost` from `@workspace/storybook`.
[security-search.mocks.ts](../storybook/security-search.mocks.ts) owns Security Search story args, frame presets, and the `security-search.host.onAction` Actions spy.
[security-search.stories.ts](../storybook/security-search.stories.ts) surfaces the widget under `Widgets/Investment Research/Issuer Research/Security Search` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, and `MobileViewport` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so the search input, result list, and selection summary can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; the mock instrument service runs in memory and published selections stay on the storybook in-memory app channel.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Test IDs

`secsearch-root`, `secsearch-query`, `secsearch-selected`, `secsearch-reference`, `secsearch-reference-table`, `secsearch-reference-empty`, `secsearch-list`, `secsearch-select-<instrumentId>`, `secsearch-loading`, `secsearch-error`, `secsearch-retry`, and `secsearch-empty`.

## Key paths

- `src/app/security-search.ts` - component, resource loading, filtering, and publish action.
- `src/app/security-search.html` - framed widget template and list states.
- `src/app/components/instrument-reference-panel/` - widget-local expansion panel and reference table composition.
- `src/app/constants/security-search.constants.ts` - fixture payload scheme.
- `src/app/constants/security-search.metadata.ts` - widget metadata and capabilities.
