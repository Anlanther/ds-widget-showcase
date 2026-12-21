# testing-utils

`@testing-utils/testing-utils` owns the generic mock widget seed helpers shared by showcase.
Mock fixtures live under [mock-data](../src/lib/mock-data/) as opaque payloads that simulate host-supplied seed state without importing widget state types.
Fixtures are non-persisted fallback seeds used only when no valid persisted widget state exists; persisted state always takes precedence.
Each widget owns its state interface and default state, so mock fixtures can change independently of widget projects.
`WIDGET_MOCK_STATES` in `widget-state.mock.ts` registers the `core-filter` widget fixture from [core-filter.mock.ts](../src/lib/mock-data/core-filter.mock.ts), which seeds country and rating filters when a seeded workspace places a `core-filter` widget and no saved filter state exists; other widget types fall back to their own defaults.

## Public API

- `resolveWidgetMockState(type, preset)` resolves a widget type and preset to its mock payload, falling back to the `default` preset and returning `undefined` when no fixture matches.
- `createMockWidgetStates(tabs)` walks workspace tab sources and builds `WidgetStateSeed` entries for every configured widget instance that has a matching fixture, using its seed `uuid` as `widgetId`.

## Showcase usage

AppShell calls `createMockWidgetStates(WORKSPACE_TABS)` and passes the result to `SharedStateService.seedWidgetStates()` as non-persisted fallback seeds; widgets resolve valid persisted widget state before falling back to these seeds.
`WORKSPACE_TABS` is defined in [workspace-tabs.constants.ts](../../../apps/showcase/src/app/features/workbench/constants/workspace-tabs.constants.ts).
Each widget seed provides `uuid`, widget `type`, and an optional `preset`, where `preset` selects the mock data variant for that instance.
When no fixture matches, the widget falls back to its own default state.

## Validation

```sh
npx nx run-many -t lint -p testing-utils --skip-nx-cache
npx nx run-many -t build -p testing-utils --skip-nx-cache
```
