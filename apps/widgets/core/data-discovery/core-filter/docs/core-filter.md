# Core Filter

`apps/widgets/core/data-discovery/core-filter` is a showcase widget remote that composes country, date, industry, company, and rating filters in stacked or horizontal layouts.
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
    tsconfig.json
    docs/
    mocks/
  src/app/
    core-filter.{ts,html,scss}
    components/
      filter-header/filter-header.{ts,html,scss}
      filter-layout-vertical/filter-layout-vertical.{ts,html,scss}
      filter-layout-horizontal/filter-layout-horizontal.{ts,html,scss}
      filter-control/filter-control.{ts,html,scss}
      company-filter/company-filter.{ts,html,scss}
      country-filter/country-filter.{ts,html,scss}
      date-filter/date-filter.{ts,html,scss}
      industry-filter/industry-filter.{ts,html,scss}
      rating-filter/rating-filter.{ts,html,scss}
    state/core-filter.store.ts
    state/core-filter-broadcast.ts
    state/core-filter-snapshots.ts
    state/core-filter-state.ts
    models/core-filter-layout.model.ts
    models/core-filter-option.model.ts
    models/core-filter-snapshot.model.ts
    models/core-filter-widget.model.ts
    constants/core-filter.constants.ts
    constants/core-filter-defaults.constants.ts
    constants/core-filter-keys.constants.ts
    constants/core-filter-layout.constants.ts
    constants/core-filter-options.constants.ts
    constants/core-filter-snapshots.constants.ts
    constants/core-filter.metadata.ts
```

The widget content in [core-filter.ts](../src/app/core-filter.ts) keeps the single content `host` input, registers a `CoreFilterHeader` template in the shared `WidgetHeaderSlotService` for its placement identity, renders the shared empty state or the active stacked or horizontal layout, renders the Config demos section, and keeps the summary and Broadcast filters action in the content footer slot.
The host owns the workspace, window, and preview frame variants and metadata badge and renders the registered header template inside the frame header under the title row; when `hideHeader` hides the frame header, the frame renders the same template in a compact strip above content.

## Layout modes

- **Stacked layout** is the default and renders active filters as `ds-expansion-panel` items inside `ds-accordion [multi]="true"`, matching the previous form behavior.
- **Horizontal layout** renders active filters as `ds-card` tiles side by side in a wrapping flex row; controls are immediately visible without expansion panels.
- The layout toggle is an icon-only `ds-button-toggle-group` (`rows` and `columns` icons) in the frame header with accessible option names `Stacked layout` and `Horizontal layout`; its options expose `cfilter-layout-vertical` and `cfilter-layout-horizontal` test IDs.
- The chosen mode persists per placement under the `layout` widget-state slice, so it survives reload and stays isolated to the placement.
- Switching modes never changes filter values, snapshot dirty state, or broadcast payloads.
- Horizontal tiles read preconfigured min and max sizes from `CORE_FILTER_HORIZONTAL_SIZING` in [core-filter-layout.constants.ts](../src/app/constants/core-filter-layout.constants.ts), expressed as multiples of `--ds-size-base` and bound per tile as `--cfilter-min-units` and `--cfilter-max-units`. Country and company are wider than rating.
- The horizontal row uses `ds-auto-grid` and `ds-auto-grid-item`; items read `minWidth` and `maxWidth` from `CORE_FILTER_HORIZONTAL_SIZING` and stack full width at or below the shared `sm` container width without horizontal overflow while the persisted mode stays horizontal.
- Each horizontal tile is a `role="group"` named by its filter display name, shows the display name and remove `ds-icon-button`, and renders the filter control without its duplicate visible label.

## Filters

The filter keys and their stable order live in [core-filter-keys.constants.ts](../src/app/constants/core-filter-keys.constants.ts).
Each key has a display name and initial expansion state in [core-filter-defaults.constants.ts](../src/app/constants/core-filter-defaults.constants.ts); Country starts expanded and the other filters start collapsed.
Company and rating option lists live in [core-filter-options.constants.ts](../src/app/constants/core-filter-options.constants.ts).
Country and industry options load from `CoreDemoService` (`listCountries()` and `listIndustries()`), so the service is the single source of truth for those choices.
`CoreFilterControl` in `src/app/components/filter-control/` renders the matching child filter for each active entry from both layouts and forwards value changes to the store.

- **Add filter**: `ds-select` in the frame header lists the filters that are not active and is disabled with an "All filters added" placeholder when none remain. Choosing one adds its default value and resets the select.
- **Country**: `ds-select` in multiple mode with service-loaded country options.
- **Date**: `ds-datepicker` in single mode storing an ISO date string or `null`.
- **Industry**: `ds-autocomplete` storing the selected industry string with service-loaded industry options. `minLength` is `1` so the suggestion panel only opens while searching and does not reopen after a selection.
- **Company**: `ds-autocomplete` plus removable `ds-chip` entries. Selected companies are excluded from suggestions, and a reactive `FormControl` clears the input and its internal selection after each company is added.
- **Rating**: three `ds-toggle` switches for ratings A, B, and C stored as a boolean record.

Each active filter has a remove `ds-icon-button` whose accessible label is `Remove <Filter> filter`. In stacked mode the button sits in the expansion panel header action; in horizontal mode it sits in the tile header. Removing a filter returns it to the Add filter options.
Clear all in the frame header resets the active filters and restores the empty state.

The empty state uses `ds-empty-state` from the design system, and the filter panel children live under `src/app/components/` with their own templates and styles.
Filter child components accept an optional `label` input so horizontal tiles render the display name once in the tile header while controls keep an `ariaLabel` fallback.

### Option loading

Country and industry each own an independent `resource()` in `CoreFilterStore` that starts only while the matching filter is active, using `params` that return `undefined` when the filter is inactive so the resource stays idle.
The store maps `FilterOption` results to design-system option lists and exposes `countryOptions` / `industryOptions`, loading signals, error messages, and `reloadCountryOptions()` / `reloadIndustryOptions()` intents.
While options are pending or failed, the filter child renders a compact inline loading block with `ds-spinner` or an error message with a Retry `ds-button`; once resolved it renders the normal filter control.
Because the two resources load independently, one filter can be loaded and editable while the other is still loading, and a failure and retry stay scoped to the affected filter.
Persisted filter values remain strings and are unaffected; a restored value resolves against the loaded options once they arrive.

## Saved filter snapshots

`CoreFilterHeader` renders the shared `WkSavedViews` component from `@widget-kit/saved-views` with the `cfilter-snapshot` test ID prefix and the filter's own `CORE_FILTER_SNAPSHOT_COPY`, name length, default name prefix, and snapshot limit inputs.
The shared component renders the snapshot selector and compact Save, Update, and Delete `ds-icon-button` actions in the frame header, with `ds-select`, `ds-dialog`, and `ds-input` for the create, delete, and dirty-switch dialogs.
Snapshots capture the complete filter configuration (`activeFilters`) and store it under a second persisted slice keyed by `snapshots` with schema version `1` in `CoreFilterStore`.
Each placement limits snapshots to 25 and names to 60 characters with case-insensitive uniqueness per placement; the core-filter snapshot helpers delegate name normalization, validation, and default naming to the shared saved-views helpers.
Creating a snapshot makes it active; editing filters while active marks the snapshot dirty; Update writes the current filters back to the active snapshot; switching or detaching while dirty requires confirmation; deleting the active snapshot clears the selection while keeping current filters.
The snapshot controls are hidden when the host supplies `features.saveStates` with the feature disabled or read denied, when the widget is rendered in a host dialog, or when the host readOnly input is set.
The snapshot select and action buttons use accessible labels from `CORE_FILTER_SNAPSHOT_COPY` instead of visible button text to keep the header compact.
The backend enforces `saveStates` create, read, update, and delete permissions for the `snapshots` widget-state slice when policies restrict them.

## State

Widget state is split into three persisted slices, each keyed per placement through `widgetStateKey({ appId, workspaceId, widgetId, key })`:

| Slice     | Local key   | Schema version | Shape                                                              |
| --------- | ----------- | -------------- | ------------------------------------------------------------------ |
| Filters   | `filters`   | `1`            | `CoreFilterWidgetState { activeFilters }`                          |
| Snapshots | `snapshots` | `1`            | `CoreFilterSnapshotsState { snapshots, activeSnapshotId }`         |
| Layout    | `layout`    | `1`            | `CoreFilterLayoutState { layoutMode: "vertical" \| "horizontal" }` |

`CoreFilterWidgetState` lives in [core-filter-widget.model.ts](../src/app/models/core-filter-widget.model.ts), with its default in [core-filter.constants.ts](../src/app/constants/core-filter.constants.ts) and filter values typed by `CoreFilterValueMap` in [core-filter-option.model.ts](../src/app/models/core-filter-option.model.ts).
`CoreFilterLayoutState` and its parser live in [core-filter-layout.model.ts](../src/app/models/core-filter-layout.model.ts), with keys, modes, default, sizing, and copy in [core-filter-layout.constants.ts](../src/app/constants/core-filter-layout.constants.ts).
Type guards validate persisted and host seed state before it is normalized.
Adding the separate `layout` slice avoids migrating existing `filters` state, and because `layout` is not a gated slice the backend accepts it without feature changes while placement pruning still removes it with the widget.
`core-filter.metadata.ts` declares `stateSchemaVersion: 3` to reflect the overall persisted widget-state contract.

`CoreFilterStore` in [core-filter.store.ts](../src/app/state/core-filter.store.ts) is provided by the `CoreFilter` component so each widget placement owns isolated state.
Country and industry option lists are transient resource state owned by the store and are not persisted; only the selected filter values live in the `filters` slice.
The widget binds the `SharedStateService.selectWidgetState<CoreFilterWidgetState>()` seed signal and the placement state keys for `filters`, `snapshots`, and `layout` to `CoreFilterStore.bindHostState()`.
The store uses `PersistedWidgetState` for each slice: valid saved state in `/api/me/widget-state` wins, then the host mock seed for filters, then `CORE_FILTER_DEFAULT_STATE` or the empty snapshots state; layout falls back to `vertical`.
The store exposes readonly computed values for active filter entries, inactive filter options, count labels, broadcast payloads, and `layoutMode`, and mutates filters, snapshots, and layout only through intent methods that save the updated state.
Clear all saves `{ activeFilters: {} }`, so an emptied filter set survives reload rather than falling back to the mock seed.

Pure helpers live in [core-filter-state.ts](../src/app/state/core-filter-state.ts) for state normalization, cloning, and immutable filter updates, in [core-filter-snapshots.ts](../src/app/state/core-filter-snapshots.ts) for snapshot naming, validation, updates, and equality, and in [core-filter-broadcast.ts](../src/app/state/core-filter-broadcast.ts) for mapping filters to broadcast payloads and summary text.

The host mock fixture lives in [core-filter.mock.ts](../../../../../../libs/testing-utils/src/lib/mock-data/core-filter.mock.ts) under the `core-filter` type and seeds country and rating filters when no persisted filter state exists and a seeded workspace places this widget.

## Broadcast

The footer Broadcast filters button is enabled when at least one active filter has a value.
Clicking it publishes an `InteropMessageType.Info` message whose text is the semicolon-separated filter summary on the app channel through `injectInterop()`, then emits a `notify` host action with the same text.
Broadcast changes use the shared interop catalog instead of widget-specific message types.
The Config demos buttons publish the versioned `core.config-endpoint.v1` message from the same shared catalog.

## Config demos

The Config demos section renders below the filter list with two buttons that publish `InteropMessageType.ConfigEndpoint` (`core.config-endpoint.v1`) on the app channel:

- **Broadcast grid config** publishes `CORE_DEMO_CONFIG_GRID_ENDPOINT` (`/api/core-demo/config-grid`) for `config-grid`.
- **Broadcast chart config** publishes `CORE_DEMO_CONFIG_CHART_ENDPOINT` (`/api/core-demo/config-chart`) for `config-chart`.

Both buttons emit a `notify` host action with the broadcast endpoint URL and remain available regardless of active filters.
The `core-filter` metadata declares `message.info` and `core.config-endpoint.v1` in `publishes`.
The seeded `core-dashboard` app places `core-filter`, `config-grid` and `config-chart` together in its `config-demos` workspace.

## Styling

The widget uses the frame header slot service and content footer slot from `@widget-frame/widget-frame` plus `ds-auto-grid`, `ds-auto-grid-item`, `ds-card`, `ds-button-toggle-group`, `ds-inline`, `ds-stack`, `ds-empty-state`, `ds-select`, `ds-autocomplete`, `ds-chip`, `ds-toggle`, `ds-datepicker`, `ds-accordion`, `ds-expansion-panel`, `ds-icon-button`, `ds-button`, and the shared `wk-saved-views` component.
Local SCSS is limited to header flex sizing, horizontal tile header typography, the Config demos section divider and heading, and the muted footer summary, using `@design-system/styles` mixins and `--ds-*` tokens only.
`CoreFilterLayoutHorizontal` passes tile min and max widths computed from the preconfigured `CORE_FILTER_HORIZONTAL_SIZING` units as `ds-auto-grid-item` `minWidth`/`maxWidth` values, so density changes and theme switching keep tile sizing aligned with the rest of the design system, and `ds-auto-grid-item` stacks tiles full width below the shared `sm` container width.

## Features

- Adds and removes country, date, industry, company, and rating filters in stacked or horizontal layouts.
- Saved snapshot controls, add filter, clear all, and the layout toggle sit in the widget frame header for both modes.
- Horizontal mode renders filters as wrapping tiles with preconfigured per-filter min and max sizes and stacks them full width at narrow container widths.
- The layout mode persists per placement under the layout slice while filter and snapshot state stay unchanged.
- Country uses a multiple select, date a `ds-datepicker`, industry and company autocompletes, and rating three `ds-toggle` switches.
- Country and industry options load from `CoreDemoService` per active filter with independent loading, error, and retry states.
- Company selections appear as removable `ds-chip` entries and are excluded from autocomplete suggestions.
- Active filter count, footer summary, and Broadcast filters enablement derive from the store state.
- Broadcast filters publishes an `InteropMessageType.Info` summary on the app channel and emits a notify host action.
- Persisted filter state survives reload through `PersistedWidgetState` with host seed and default fallback.
- Saved filter snapshots persist per placement under the `snapshots` key with create, switch, update, delete, and detach actions.
- The `saveStates` feature permissions from access policies hide or disable snapshot controls and are enforced at the backend widget-state boundary.

## Design system components

| Package                     | Class                    | Selector                   |
| --------------------------- | ------------------------ | -------------------------- |
| `@design-system/ui`         | `DsButton`               | `ds-button`                |
| `@design-system/ui`         | `DsCard`                 | `ds-card`                  |
| `@design-system/ui`         | `DsEmptyState`           | `ds-empty-state`           |
| `@design-system/ui`         | `DsIconButton`           | `ds-icon-button`           |
| `@design-system/ui`         | `DsSpinner`              | `ds-spinner`               |
| `@design-system/forms`      | `DsButtonToggleGroup`    | `ds-button-toggle-group`   |
| `@design-system/forms`      | `DsSelect`               | `ds-select`                |
| `@design-system/forms`      | `DsInput`                | `ds-input`                 |
| `@design-system/forms`      | `DsAutocomplete`         | `ds-autocomplete`          |
| `@design-system/forms`      | `DsChip`                 | `ds-chip`                  |
| `@design-system/forms`      | `DsToggle`               | `ds-toggle`                |
| `@design-system/disclosure` | `DsAccordion`            | `ds-accordion`             |
| `@design-system/disclosure` | `DsExpansionPanel`       | `ds-expansion-panel`       |
| `@design-system/disclosure` | `DsExpansionPanelAction` | `[dsExpansionPanelAction]` |
| `@design-system/layout`     | `DsAutoGrid`             | `ds-auto-grid`             |
| `@design-system/layout`     | `DsAutoGridItem`         | `ds-auto-grid-item`        |
| `@design-system/layout`     | `DsInline`               | `ds-inline`                |
| `@design-system/layout`     | `DsStack`                | `ds-stack`                 |
| `@design-system/pickers`    | `DsDatepicker`           | `ds-datepicker`            |

## Custom components

| Component                                                     | Path                                                                      | Purpose                                                                                                                                                                  |
| ------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CoreFilter`                                                  | `src/app/core-filter.ts`                                                  | Widget shell with content-header projection, stacked or horizontal layout switch, empty state, footer summary, broadcast action, feature access, and host state binding. |
| `CoreFilterHeader`                                            | `src/app/components/filter-header/filter-header.ts`                       | Content header with snapshot controls, add-filter select, clear all, and the layout toggle.                                                                              |
| `CoreFilterLayoutVertical`                                    | `src/app/components/filter-layout-vertical/filter-layout-vertical.ts`     | Stacked accordion layout with expansion panels and remove actions.                                                                                                       |
| `CoreFilterLayoutHorizontal`                                  | `src/app/components/filter-layout-horizontal/filter-layout-horizontal.ts` | Horizontal wrapping tile layout with per-filter min and max sizing.                                                                                                      |
| `CoreFilterControl`                                           | `src/app/components/filter-control/filter-control.ts`                     | Shared filter control switch forwarding value changes to the store.                                                                                                      |
| `WkSavedViews`                                                | `libs/widget-kit/saved-views/src/lib/saved-views/wk-saved-views.ts`       | Shared saved-view selector, actions, and confirmation dialogs used by the filter header.                                                                                 |
| `CoreFilterStore`                                             | `src/app/state/core-filter.store.ts`                                      | Component-provided store exposing computed filter entries, service-backed option resources, layout mode, labels, broadcast payloads, and intents.                        |
| `CoreCountryFilter`                                           | `src/app/components/country-filter/country-filter.ts`                     | Multiple country select filter child component with option loading and retry states.                                                                                     |
| `CoreDateFilter`                                              | `src/app/components/date-filter/date-filter.ts`                           | Single datepicker filter child component.                                                                                                                                |
| `CoreIndustryFilter`                                          | `src/app/components/industry-filter/industry-filter.ts`                   | Industry autocomplete filter child component with option loading and retry states.                                                                                       |
| `CoreCompanyFilter`                                           | `src/app/components/company-filter/company-filter.ts`                     | Company autocomplete and removable chip list filter child component.                                                                                                     |
| `CoreRatingFilter`                                            | `src/app/components/rating-filter/rating-filter.ts`                       | Rating toggle filter child component for A, B, and C ratings.                                                                                                            |
| `WidgetContent`, `WidgetContentHeader`, `WidgetContentFooter` | `libs/widget-frame/src/lib/widget-frame/widget-content.ts`                | Host frame content container with header and footer projection slots.                                                                                                    |

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `CoreFilter` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation content into section files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/index.ts) splits story args, presets, seeded filter and layout state, deferred and failing seed-state providers, and the Actions spies into concept files re-exported through `index.ts`.
[core-filter.stories.ts](../storybook/core-filter.stories.ts) surfaces the widget under `Widgets/Core/Data Discovery/Core Filter` with global autodocs, `ResizableWidgetFrame`, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `LoadingPartialContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, `ContentError`, and horizontal layout stories.
`LoadingContent` uses a pending option service stub with seeded country and industry filters, while `LoadingPartialContent` resolves country options immediately and leaves industry options pending so the mixed loaded and loading state is visible.
Seeded stories provide a fixture `CoreDemoService` so country and industry options resolve immediately, and option request spies appear in the Actions panel.
`HorizontalLayout`, `HorizontalLayoutWide`, `HorizontalLayoutCompact`, `HorizontalLayoutMobile`, and `HorizontalLayoutEmpty` seed the `layout` slice through provider fixtures to inspect tile sizing, wrapping, header controls, and the empty state without changing mode manually.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so filter content, the frame header controls, footer summary, and add-filter controls can be inspected at different frame sizes.
`SavedSnapshots` and `DirtySavedSnapshot` seed snapshot state with active and unsaved-changes states, while `SnapshotsDisabled`, `SnapshotsReadOnly`, and `ReadOnlyWidget` cover feature permission and host readOnly presentation.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory and widget state stays session-only.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Tests

Widget-local Playwright coverage lives in [tests/core-filter.spec.ts](../tests/core-filter.spec.ts) and runs with `npx nx run widgets-core-filter:e2e`.
Its [playwright.config.ts](../playwright.config.ts) starts only the local widget gateway and the Core Filter widget dev server and targets the standalone preview through `http://localhost:4300/widgets/widgets_core_filter/`.

The suite covers:

- Empty state and disabled Broadcast action before filters are added.
- Adding each filter type, selecting country and industry values, adding and removing company chips, toggling a rating, and picking a date.
- Header snapshot creation, switching, updating, deleting, and validation flows.
- Switching to horizontal layout, verifying tiles render side by side, wrapped, and without horizontal overflow, editing and removing filters in horizontal mode, and switching back to stacked layout.
