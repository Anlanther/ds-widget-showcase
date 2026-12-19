# ADR 0015: Seed Widget State with testing-utils Mocks

## Status

Accepted

## Date

2026-12-18

## Scope

- `widget`
- `showcase`
- `testing-utils`
- `shared-state`

## Context

Showcase needs realistic initial widget data for demos across multiple workspaces, while widget projects must stay decoupled and own their state shapes.
The earlier approach passed preset inputs and kept mocks and widget state interfaces in shared locations, which mixed demo data with runtime contracts.
The debate moved mocks into `testing-utils`, moved widget state interfaces into each widget remote, and renamed the shared library from `showcase/state` to `shared-state`.

## Decision

Create `@testing-utils/testing-utils` to own mock widget state data for showcase.
Store one opaque mock data file per widget remote under `libs/testing-utils/src/lib/mock-data/`, keyed by preset names and typed as `Readonly<Record<string, unknown>>`.
Provide `resolveWidgetMockState(type, preset)` with a `default` preset fallback and `createMockWidgetStates(tabs)` that walks workspace tab seed entries and builds `WidgetStateSnapshot` entries using each seed `uuid` as `widgetId`.
Register every widget mock map in `WIDGET_MOCK_STATES` and export new fixtures from the library index.
Have `Workbench` seed `SharedStateService` in its constructor with `createMockWidgetStates(WORKSPACE_TABS)`.
Keep widget state interfaces, default state, and type guards inside each widget remote, and keep `@shared-state/shared-state` widget-agnostic.
When no fixture matches, seed nothing and let the widget fall back to its own default state.

## Alternatives considered

- **Keep mock data inside each widget remote** - rejected because the host would need to import widget code or load extra mock exposes and mocks would ship with every widget.
- **Hardcode mock data in showcase** - rejected because the host would know every widget's domain shape and duplicate fixtures.
- **Keep widget state interfaces and mocks in `shared-state`** - rejected because the shared runtime library would couple to every widget's state shape.
- **Pass state through a preset input** - rejected because state belongs in the shared state service and inputs should carry identity and context only.
- **Generate mock data from remote metadata** - rejected because realistic demo data needs domain-specific payloads.

## Consequences

- The host seeds state without importing widget types or state interfaces.
- A new widget may add a fixture file and register it in `WIDGET_MOCK_STATES`.
- Widgets remain runnable in standalone previews through their own defaults.
- Mock fixtures can change independently of widget projects.
- Workspace seed entries in `workspace-tabs.constants.ts` select fixtures with an optional `preset`.

## References

- [testing-utils.md](../../libs/testing-utils/docs/testing-utils.md)
- [widget-state.md](../../libs/shared-state/docs/widget-state.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- Thread "Showcase widget state mock data passing"
- Thread "Move widget state interfaces to widget projects"
