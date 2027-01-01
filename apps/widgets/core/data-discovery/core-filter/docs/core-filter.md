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
    tsconfig.json
    docs/
    mocks/
  src/app/
    core-filter.{ts,html,scss}
    components/company-filter/company-filter.{ts,html,scss}
    components/country-filter/country-filter.{ts,html,scss}
    components/date-filter/date-filter.{ts,html,scss}
    components/industry-filter/industry-filter.{ts,html,scss}
    components/rating-filter/rating-filter.{ts,html,scss}
    components/snapshot-controls/snapshot-controls.{ts,html,scss}
    state/core-filter.store.ts
    state/core-filter-broadcast.ts
    state/core-filter-snapshots.ts
    state/core-filter-state.ts
    models/core-filter-option.model.ts
    models/core-filter-snapshot.model.ts
    models/core-filter-widget.model.ts
    constants/core-filter.constants.ts
    constants/core-filter-defaults.constants.ts
    constants/core-filter-keys.constants.ts
    constants/core-filter-options.constants.ts
    constants/core-filter-snapshots.constants.ts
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

## Saved filter snapshots

`CoreFilterSnapshots` in `src/app/components/snapshot-controls/` renders the snapshot selector, Save, Update, Delete, and detach controls with `ds-select`, `ds-button`, `ds-dialog`, and `ds-input`.
Snapshots capture the complete filter configuration (`activeFilters`) and store it under a second persisted slice keyed by `snapshots` with schema version `1` in `CoreFilterStore`.
Each placement limits snapshots to 25 and names to 60 characters with case-insensitive uniqueness per placement.
Creating a snapshot makes it active; editing filters while active marks the snapshot dirty; Update writes the current filters back to the active snapshot; switching or detaching while dirty requires confirmation; deleting the active snapshot clears the selection while keeping current filters.
The snapshot controls are hidden when the host supplies `features.saveStates` with the feature disabled or read denied, when the widget is rendered in a host dialog, or when the host readOnly input is set.
The backend enforces `saveStates` create, read, update, and delete permissions for the `snapshots` widget-state slice when policies restrict them.

## State

Widget state is the `CoreFilterWidgetState` interface in [core-filter-widget.model.ts](../src/app/models/core-filter-widget.model.ts), with its default in [core-filter.constants.ts](../src/app/constants/core-filter.constants.ts).
`CoreFilterWidgetState` carries an `activeFilters` map typed by `CoreFilterValueMap` in [core-filter-option.model.ts](../src/app/models/core-filter-option.model.ts).
Type guards validate persisted and host seed state before it is normalized into cloned filter values.
`CORE_FILTER_STATE_SCHEMA_VERSION` is `1`, and `CORE_FILTER_STATE_KEY` is `filters`.

`CoreFilterStore` in [core-filter.store.ts](../src/app/state/core-filter.store.ts) is provided by the `CoreFilter` component so each widget placement owns isolated state.
The widget binds the `SharedStateService.selectWidgetState<CoreFilterWidgetState>()` seed signal and the placement state keys for `filters` and `snapshots` to `CoreFilterStore.bindHostState()`.
The store uses `PersistedWidgetState<CoreFilterWidgetState>` for filters and `PersistedWidgetState<CoreFilterSnapshotsState>` for snapshots: valid saved state in `/api/me/widget-state` wins, then the host mock seed, then `CORE_FILTER_DEFAULT_STATE` or the empty snapshots state.
The store exposes readonly computed values for active filter entries, inactive filter options, count labels, and broadcast payloads, and mutates filters only through intent methods that save the updated state.
Clear all saves `{ activeFilters: {} }`, so an emptied filter set survives reload rather than falling back to the mock seed.

Pure helpers live in [core-filter-state.ts](../src/app/state/core-filter-state.ts) for state normalization, cloning, and immutable filter updates, in [core-filter-snapshots.ts](../src/app/state/core-filter-snapshots.ts) for snapshot naming, validation, updates, and equality, and in [core-filter-broadcast.ts](../src/app/state/core-filter-broadcast.ts) for mapping filters to broadcast payloads and summary text.

The host mock fixture lives in [core-filter.mock.ts](../../../../../../libs/testing-utils/src/lib/mock-data/core-filter.mock.ts) under the `core-filter` type and seeds country and rating filters when no persisted filter state exists and a seeded workspace places this widget.

## Broadcast

The footer Broadcast filters button is enabled when at least one active filter has a value.
Clicking it publishes an `InteropMessageType.Info` message whose text is the semicolon-separated filter summary on the app channel through `injectInterop()`, then emits a `notify` host action with the same text.
Broadcast changes use the shared interop catalog instead of widget-specific message types.

## Styling

The widget uses `ds-stack`, `ds-inline`, `ds-empty-state`, `ds-select`, `ds-autocomplete`, `ds-chip`, `ds-toggle`, `ds-datepicker`, `ds-accordion`, `ds-expansion-panel`, `ds-icon-button`, and `ds-button`.
Local SCSS is limited to host sizing, the stretchable layout container, add-filter flex sizing, and the muted footer summary, using `@design-system/styles` mixins and `--ds-*` tokens only.

## Features

- Adds and removes country, date, industry, company, and rating filters in an accordion form.
- Country uses a multiple select, date a `ds-datepicker`, industry and company autocompletes, and rating three `ds-toggle` switches.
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
| `@design-system/ui`         | `DsEmptyState`           | `ds-empty-state`           |
| `@design-system/ui`         | `DsIconButton`           | `ds-icon-button`           |
| `@design-system/forms`      | `DsSelect`               | `ds-select`                |
| `@design-system/forms`      | `DsInput`                | `ds-input`                 |
| `@design-system/forms`      | `DsAutocomplete`         | `ds-autocomplete`          |
| `@design-system/forms`      | `DsChip`                 | `ds-chip`                  |
| `@design-system/forms`      | `DsToggle`               | `ds-toggle`                |
| `@design-system/disclosure` | `DsAccordion`            | `ds-accordion`             |
| `@design-system/disclosure` | `DsExpansionPanel`       | `ds-expansion-panel`       |
| `@design-system/disclosure` | `DsExpansionPanelAction` | `[dsExpansionPanelAction]` |
| `@design-system/layout`     | `DsInline`               | `ds-inline`                |
| `@design-system/layout`     | `DsStack`                | `ds-stack`                 |
| `@design-system/pickers`    | `DsDatepicker`           | `ds-datepicker`            |
| `@design-system/overlays`   | `DsDialog`               | `ds-dialog`                |
| `@design-system/overlays`   | `DsDialogFooter`         | `[dsDialogFooter]`         |

## Custom components

| Component                              | Path                                                        | Purpose                                                                                                                                                        |
| -------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CoreFilter`                           | `src/app/core-filter.ts`                                    | Widget shell with snapshot row, add-filter select, clear all, accordion composition, footer summary, broadcast action, feature access, and host state binding. |
| `CoreFilterSnapshots`                  | `src/app/components/snapshot-controls/snapshot-controls.ts` | Snapshot selector and actions with create, delete, and dirty-switch confirmation dialogs.                                                                      |
| `CoreFilterStore`                      | `src/app/state/core-filter.store.ts`                        | Component-provided store exposing computed filter entries, options, labels, broadcast payloads, and intents.                                                   |
| `CoreCountryFilter`                    | `src/app/components/country-filter/country-filter.ts`       | Multiple country select filter child component.                                                                                                                |
| `CoreDateFilter`                       | `src/app/components/date-filter/date-filter.ts`             | Single datepicker filter child component.                                                                                                                      |
| `CoreIndustryFilter`                   | `src/app/components/industry-filter/industry-filter.ts`     | Industry autocomplete filter child component.                                                                                                                  |
| `CoreCompanyFilter`                    | `src/app/components/company-filter/company-filter.ts`       | Company autocomplete and removable chip list filter child component.                                                                                           |
| `CoreRatingFilter`                     | `src/app/components/rating-filter/rating-filter.ts`         | Rating toggle filter child component for A, B, and C ratings.                                                                                                  |
| `WidgetContent`, `WidgetContentFooter` | `libs/widget-frame/src/lib/widget-frame/widget-content.ts`  | Host frame content container and footer projection slot.                                                                                                       |

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `CoreFilter` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation content into section files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/index.ts) splits story args, presets, seeded filter state, deferred and failing seed-state providers, and the Actions spies into concept files re-exported through `index.ts`.
[core-filter.stories.ts](../storybook/core-filter.stories.ts) surfaces the widget under `Widgets/Core/Data Discovery/Core Filter` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so filter accordions, the footer summary, and add-filter controls can be inspected at different frame sizes.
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
- Inactive filter options, active filter count, Broadcast enablement, removing a filter back to the Add filter options, Clear all, and empty console diagnostics.
- Snapshot creation, duplicate-name validation, dirty update, dirty-switch confirmation, detach state, and deletion.
