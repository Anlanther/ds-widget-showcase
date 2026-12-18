# testing-utils

`@testing-utils/testing-utils` owns the mock widget state data shared by showcase.
Mock data lives one file per widget remote under [mock-data](../src/lib/mock-data/).
Each file exports preset-keyed data typed against the matching shared state contract from `@shared-state/shared-state`.

## Public API

- Per-widget mock maps such as `STATS_WIDGET_MOCK_STATES` and `TEAM_WIDGET_MOCK_STATES`.
- `resolveWidgetMockState(kind, preset)` resolves a kind and preset to its typed state, falling back to `DEFAULT_WIDGET_STATES`.
- `createMockWidgetStates(tabs)` walks workspace tab sources and builds `WidgetStateSnapshot` entries for every configured widget instance.

## Showcase usage

[Workbench](../../../apps/showcase/src/app/features/workbench/workbench.ts) calls `createMockWidgetStates(WORKSPACE_TABS)` and passes the result to `SharedStateService.seedWidgetStates()`.
`WORKSPACE_TABS` is defined in [workspace-tabs.constants.ts](../../../apps/showcase/src/app/features/workbench/constants/workspace-tabs.constants.ts).
The `preset` field on each widget config selects the mock data variant for that instance.

## Validation

```sh
npx nx run-many -t lint -p testing-utils --skip-nx-cache
npx nx run-many -t build -p testing-utils --skip-nx-cache
```
