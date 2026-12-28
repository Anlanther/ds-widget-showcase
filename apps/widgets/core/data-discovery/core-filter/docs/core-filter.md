# Core Filter

`apps/widgets/core/data-discovery/core-filter` is a showcase widget remote that composes country, date, industry, company, and rating filters in a collapsible form.
Its widget type, Nx project, container, and display name are `core-filter`, `widgets-core-filter`, `widgets_core_filter`, and `Core Filter`.
The widget metadata is defined in [core-filter.metadata.ts](../src/app/constants/core-filter.metadata.ts) and exposed as `./Metadata`.
The widget shell is exposed as `./Widget` from `src/widget.ts`, and the standalone preview renders it through `src/remote/remote-shell.ts`.

## Layout

```text
apps/widgets/core/data-discovery/core-filter/
  playwright.config.ts
  tests/core-filter.spec.ts
  storybook/
    core-filter.stories.ts
    core-filter.mocks.ts
    tsconfig.json
  src/app/
    core-filter.{ts,html,scss}
    components/company-filter/company-filter.{ts,html,scss}
    components/country-filter/country-filter.{ts,html,scss}
    components/date-filter/date-filter.{ts,html,scss}
    components/industry-filter/industry-filter.{ts,html,scss}
    components/rating-filter/rating-filter.{ts,html,scss}
    state/core-filter.store.ts
    state/core-filter-broadcast.ts
    state/core-filter-state.ts
    models/core-filter-option.model.ts
    models/core-filter-widget.model.ts
    constants/core-filter.constants.ts
    constants/core-filter-defaults.constants.ts
    constants/core-filter-keys.constants.ts
    constants/core-filter-options.constants.ts
    constants/core-filter.metadata.ts
```

The widget content in [core-filter.ts](../src/app/core-filter.ts) keeps the single content `host` input, add-filter select, Clear all action, accordion of active filters, footer summary, Broadcast filters action, interop channel publishing, and host action adaptation.
It renders `app-widget-content` from `@widget-frame/widget-frame` with the summary and Broadcast action in the content footer slot; the host owns the workspace, window, and preview frame variants and metadata badge.

## Filters

The filter keys and their stable order live in [core-filter-keys.constants.ts](../src/app/constants/core-filter-keys.constants.ts).
Each key has a display name and initial expansion state in [core-filter-defaults.constants.ts](../src/app/constants/core-filter-defaults.constants.ts); Country starts expanded and the other filters start collapsed.
Country, industry, company, and rating option lists live in [core-filter-options.constants.ts](../src/app/constants/core-filter-options.constants.ts).

- **Add filter**: `ds-select` lists the filters that are not active and is disabled with an "All filters added" placeholder when none remain. Choosing one adds its default value and resets the select.
- **Country**: `ds-select` in multiple mode with the country option list.
- **Date**: `ds-datepicker` in single mode storing an ISO date string or `null`.
- **Industry**: `ds-autocomplete` storing the selected industry string. `minLength` is `1` so the suggestion panel only opens while searching and does not reopen after a selection.
- **Company**: `ds-autocomplete` plus removable `ds-chip` entries. Selected companies are excluded from suggestions, and a reactive `FormControl` clears the input and its internal selection after each company is added.
- **Rating**: three `ds-toggle` switches for ratings A, B, and C stored as a boolean record.

Each active filter renders in a `ds-expansion-panel` with `ds-accordion [multi]="true"` and a header action `ds-icon-button` whose accessible label is `Remove <Filter> filter`.
Removing a filter returns it to the Add filter options.
Clear all resets the active filters and restores the empty state.

The empty state uses `ds-empty-state` from the design system, and the filter panel children live under `src/app/components/` with their own templates and styles.

## State

Widget state is the `CoreFilterWidgetState` interface in [core-filter-widget.model.ts](../src/app/models/core-filter-widget.model.ts), with its default in [core-filter.constants.ts](../src/app/constants/core-filter.constants.ts).
`CoreFilterWidgetState` carries an `activeFilters` map typed by `CoreFilterValueMap` in [core-filter-option.model.ts](../src/app/models/core-filter-option.model.ts).
Type guards validate persisted and host seed state before it is normalized into cloned filter values.
`CORE_FILTER_STATE_SCHEMA_VERSION` is `1`, and `CORE_FILTER_STATE_KEY` is `filters`.

`CoreFilterStore` in [core-filter.store.ts](../src/app/state/core-filter.store.ts) is provided by the `CoreFilter` component so each widget placement owns isolated state.
The widget binds the `SharedStateService.selectWidgetState<CoreFilterWidgetState>()` seed signal and the placement state key to `CoreFilterStore.bindHostState()`.
The store uses `PersistedWidgetState<CoreFilterWidgetState>`: valid saved state in `/api/me/widget-state` wins, then the host mock seed, then `CORE_FILTER_DEFAULT_STATE`.
The store exposes readonly computed values for active filter entries, inactive filter options, count labels, and broadcast payloads, and mutates filters only through intent methods that save the updated state.
Clear all saves `{ activeFilters: {} }`, so an emptied filter set survives reload rather than falling back to the mock seed.

Pure helpers live in [core-filter-state.ts](../src/app/state/core-filter-state.ts) for state normalization and immutable filter updates, and in [core-filter-broadcast.ts](../src/app/state/core-filter-broadcast.ts) for mapping filters to broadcast payloads and summary text.

The host mock fixture lives in [core-filter.mock.ts](../../../../../../libs/testing-utils/src/lib/mock-data/core-filter.mock.ts) under the `core-filter` type and seeds country and rating filters when no persisted filter state exists and a seeded workspace places this widget.

## Broadcast

The footer Broadcast filters button is enabled when at least one active filter has a value.
Clicking it publishes an `InteropMessageType.Info` message whose text is the semicolon-separated filter summary on the app channel through `injectInterop()`, then emits a `notify` host action with the same text.
Broadcast changes use the shared interop catalog instead of widget-specific message types.

## Styling

The widget uses `ds-stack`, `ds-inline`, `ds-empty-state`, `ds-select`, `ds-autocomplete`, `ds-chip`, `ds-toggle`, `ds-datepicker`, `ds-accordion`, `ds-expansion-panel`, `ds-icon-button`, and `ds-button`.
Local SCSS is limited to host sizing, the stretchable layout container, add-filter flex sizing, and the muted footer summary, using `@design-system/styles` mixins and `--ds-*` tokens only.

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `CoreFilter` with `WidgetStoryHost` from `@workspace/storybook`.
[core-filter.mocks.ts](../storybook/core-filter.mocks.ts) owns Core Filter story args, frame presets, and the `core-filter.host.onAction` Actions spy.
[core-filter.stories.ts](../storybook/core-filter.stories.ts) surfaces the widget under `Widgets/Core/Data Discovery/Core Filter` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, and `MobileViewport` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so filter accordions, the footer summary, and add-filter controls can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory and widget state stays session-only.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Tests

Widget-local Playwright coverage lives in [tests/core-filter.spec.ts](../tests/core-filter.spec.ts) and runs with `npx nx run widgets-core-filter:e2e`.
Its [playwright.config.ts](../playwright.config.ts) starts only the local widget gateway and the Core Filter widget dev server and targets the standalone preview through `http://localhost:4300/widgets/widgets_core_filter/`.

The suite covers:

- Empty state and disabled Broadcast action before filters are added.
- Adding each filter type, selecting country and industry values, adding and removing company chips, toggling a rating, and picking a date.
- Inactive filter options, active filter count, Broadcast enablement, removing a filter back to the Add filter options, Clear all, and empty console diagnostics.
