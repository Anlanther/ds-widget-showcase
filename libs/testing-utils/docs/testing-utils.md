# testing-utils

`@testing-utils/testing-utils` owns the mock widget state data shared by showcase.
Mock data lives one file per widget remote under [mock-data](../src/lib/mock-data/).
Each file exports preset-keyed opaque payloads that simulate host-supplied state without importing widget state types.
Each widget owns its state interface and default state, so mock fixtures can change independently of widget projects.

## Public API

- Per-widget mock maps such as `STATS_MOCK_STATES` and `TEAM_MOCK_STATES`, typed as `Readonly<Record<string, unknown>>`.
- `resolveWidgetMockState(type, preset)` resolves a widget type and preset to its mock payload, falling back to the `default` preset and returning `undefined` when no fixture matches.
- `createMockWidgetStates(tabs)` walks workspace tab sources and builds `WidgetStateSnapshot` entries for every configured widget instance that has a matching fixture, using its seed `uuid` as `widgetId`.

## Showcase usage

[Workbench](../../../apps/showcase/src/app/features/workbench/workbench.ts) calls `createMockWidgetStates(WORKSPACE_TABS)` and passes the result to `SharedStateService.seedWidgetStates()`.
`WORKSPACE_TABS` is defined in [workspace-tabs.constants.ts](../../../apps/showcase/src/app/features/workbench/constants/workspace-tabs.constants.ts).
Each widget seed provides `uuid`, widget `type`, and optional `preset`, where `preset` selects the mock data variant for that instance.
When no fixture matches, the widget falls back to its own default state.

## Validation

```sh
npx nx run-many -t lint -p testing-utils --skip-nx-cache
npx nx run-many -t build -p testing-utils --skip-nx-cache
```
