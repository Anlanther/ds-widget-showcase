# ADR 0031: Use Component-Provided State Services for Complex Widgets

## Status

Accepted

## Date

2026-12-20

## Scope

- `widget`
- `showcase`

## Context

ADR 0010 keeps transient view state in components and promotes state to a feature service only when siblings need it or it must outlive a component.
It does not say how a single widget remote should organize substantial widget-local state.
The Core Grid widget grew past 500 lines because one component mixed the host contract, AG Grid module and column configuration, filter translation, order loading, editing and bulk validation, server paging, grid state persistence, and AG Grid event wiring.
The component owned dozens of signals, two grid APIs, two `GridStateController` instances, a `GridEditController`, and a `GridInfiniteQueryController` in one file.
Options discussed were keeping all state in the component, moving it into a root `@Service()` singleton, or giving the widget a component-provided state service.

A root singleton would share mutable signals and controllers across every placement of the same widget, which breaks per-placement isolation and placement-scoped grid state keys.
Keeping everything in the component left one large class with mixed responsibilities and made AG Grid bindings and state transitions hard to change independently.
Moving widget-specific state into `@shared-state/shared-state` or showcase would cross widget boundaries and violate the widget-owned state rules.

## Decision

Complex widget-local state uses a dedicated component-provided state service directly under `apps/widgets/<widget-name>/src/app/state/<name>.store.ts`, following the widget folder rules in ADR 0032.

- **Component-provided lifetime** - The widget component lists the store in its `providers` array and injects it.
  Each widget placement receives its own store instance, and the store is destroyed with the component so state stays isolated per placement and resets on tab close or reload unless it is persisted through `GridStateService`.
- **State service ownership** - The store owns widget signals, resources, and stateful grid controllers, exposes readonly signals, and mutates state through intent methods.
  The widget shell and its focused child components remain responsible for the host contract inputs, frame chrome, widget channel adaptation, template bindings, and presentation configuration.
- **AG Grid binding companion** - Keep imperative AG Grid API access, `GridStateController` instances, transactions, and grid option application in a companion component-provided binding service rather than in the state store.
- **Pure helpers and constants** - Keep query translators and other pure widget helpers alongside the store in the widget's `state/` folder, and keep AG Grid modules, column definitions, and options in the widget's `constants/` folder.
- **Small widgets stay local** - Simple widgets with only a few component-local signals continue to keep state in the component until the state and interactions justify extracting a store.
- **Host context** - The widget component passes its host identity signals and `onAction` signal to the store so the store derives placement-scoped grid keys and sends host intents without reading host state directly.

## Alternatives considered

- **Keep all Core Grid state in the widget component** - rejected because the component exceeded the 500-line rule and combined data loading, editing, paging, persistence, and rendering concerns in one class.
- **Use a root `@Service()` store for the widget** - rejected because a singleton would share mutable state across widget placements, breaking isolation and placement-scoped persistence.
- **Put widget-specific state in `@shared-state/shared-state` or showcase** - rejected because widget-specific state types and mutable state stay inside the widget remote.
- **Adopt NgRx SignalStore for the widget** - rejected because ADR 0010 already rejects NgRx stores for this workspace without a documented cross-domain exception.

## Consequences

- Each Core Grid placement gets isolated state, and controllers and resources are cleaned up with the component.
- The widget component is reduced to host-contract adaptation, template configuration, and event forwarding.
- State services are visible in the widget component's injector tree in Angular DevTools and use `debugName` values prefixed with the store name.
- Persisted grid view state still flows through the shared `GridStateService` and host `GridStateStore`; the component-provided store only owns transient widget state.
- Future widgets with substantial state follow the same store plus grid-binding split instead of growing monolithic components.

## References

- [ADR 0010: State Management with Signals and Services](./0010-state-management-with-signals-and-services.md)
- [ADR 0025: Keep Open Workbenches Mounted](./0025-keep-open-workbenches-mounted.md)
- [ADR 0032: Standardize Widget Remote Folder Structure](./0032-standardize-widget-remote-folder-structure.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- [state patterns](../../.agents/skills/state-management/references/state-patterns.md)
- [Core Grid widget docs](../../apps/widgets/core-grid/docs/core-grid.md)
- [CoreGridStore](../../apps/widgets/core-grid/src/app/state/core-grid.store.ts)
