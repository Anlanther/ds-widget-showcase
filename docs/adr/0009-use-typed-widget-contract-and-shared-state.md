# ADR 0009: Use Typed Widget Contract and Shared State

## Status

Accepted

## Date

2026-12-18

## Scope

- `widget`
- `showcase`
- `shared-state`

## Context

Remote widgets need host state, instance identity, card chrome, and a way to notify the host without importing host code.
The early design passed a `preset` input and kept widget state interfaces in a shared library, which coupled the shared package to every widget's domain and made widget projects less independent.
The contract was debated while moving widget state interfaces into widget projects and renaming the shared library to `shared-state`.

## Decision

Let `@shared-state/shared-state` own the generic typed contract shared by the host and remotes.
Every remote widget declares `widgetId`, `workspaceId`, `onAction`, and the card chrome inputs through `WidgetHostInputs`.
`WidgetAction` describes intents sent to the host, and `onAction` is a callback input because `NgComponentOutlet` supports inputs but not outputs.
`SharedStateService` exposes host-supplied widget state keyed by `workspaceId` and `widgetId`, with generic `WidgetStateSnapshot<TState>` and `selectWidgetState<TState>` APIs.
Keep each widget's state interfaces, defaults, and type guards inside that widget remote under `src/app/models/` and `src/app/constants/`.
Keep `WidgetMetadata` and `isWidgetMetadata` in the shared library because metadata is the catalog contract consumed by the host.
Pass IDs and read-only context instead of mutable objects, and never import showcase code from a widget.

## Alternatives considered

- **Pass a `preset` input with widget state** - rejected because it duplicates shared state in inputs and keeps initial state coupled to host seeds.
- **Put every widget's state interfaces in `shared-state`** - rejected because the shared library would depend on every widget's domain and break decoupling.
- **Use a global store for host-widget communication** - rejected because it couples remotes to host internals and complicates independent deployment.
- **Emit DOM events or use an untyped event bus** - rejected because the contract would lose type safety and discoverability.
- **Bind widget outputs through `NgComponentOutlet`** - rejected because the outlet does not support output bindings, so a typed callback input is required.
- **Maintain a central widget kind list in showcase** - rejected because runtime metadata discovery removes host edits for new widgets.

## Consequences

- The host and remotes share one typed contract with no host imports from widgets.
- Widgets fall back to their own default state when the host has not seeded state, so standalone previews remain usable.
- Widget-specific state can change independently of the shared library.
- Hosts seed state with opaque payloads and widgets interpret them with their own types.
- Adding a new action requires extending `WidgetAction` and handling it in the host.

## References

- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [widget-state.md](../../libs/shared-state/docs/widget-state.md)
- [widget-metadata.md](../../libs/shared-state/docs/widget-metadata.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- Thread "Move widget state interfaces to widget projects"
