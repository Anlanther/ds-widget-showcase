# ADR 0010: State Management with Signals and Services

## Status

Accepted

## Date

2026-12-18

## Scope

- `showcase`
- `widget`
- `shared-state`
- `workspace`

## Context

A question compared classic NgRx Store with signals for modern Angular applications, including a large legacy app with reducers, effects, and selectors.
The debate then examined showcase and remote widgets, asking whether NgRx Store or NgRx SignalStore should standardize state across the workspace.
Follow-up questions clarified that the intent was no NgRx and no global signal store, and asked where feature state files should live.
Showcase and widget state spans local component state, feature state shared by sibling components, and cross-remote state.

## Decision

Use Angular signals, `computed()`, `linkedSignal()`, and `resource()` with services instead of NgRx Store or NgRx SignalStore.
Keep state with the owner that needs it: transient view state stays in the component, feature state shared by sibling components uses a feature service, and app-wide state uses a core service.
Provide feature state on the route when its lifetime should match a route, as `WorkbenchStore` does for workspace widget state.
Share state across the host and remotes only through typed contracts or shared singleton services in `@shared-state/shared-state`.
Use `resource()` for asynchronous loading, error, and retry state instead of ad hoc loading flags.
Use `linkedSignal()` for local state that must reset when host state changes, and use `computed()` instead of `effect()` to derive state.
Name shared feature state folders `state/` and not `store/`.
Do not create a global application store, and do not add NgRx Store or SignalStore without a specific documented cross-domain requirement.
Evaluate a feature-scoped signal store only for normalized entities, devtools, or complex async orchestration, and document the exception.
Standardize these rules in the `state-management` skill and Angular instructions.

## Alternatives considered

- **NgRx Store with actions, reducers, effects, and selectors** - rejected for this workspace because signals, computed values, and scoped services cover the state needs with less ceremony and no global store.
- **NgRx SignalStore** - rejected as the default because it still introduces a store abstraction and conventions that the workspace does not need.
- **A single global signal store** - rejected because it recreates the coupling of a root store without a cross-domain requirement.
- **Component-only state everywhere** - rejected because feature and cross-remote state need owners that outlive a component or cross remote boundaries.
- **`effect()` for derived state** - rejected because `computed()` expresses dependencies more safely and avoids synchronization loops.

## Consequences

- State files live with the owner component or feature and use `state/` naming.
- State is promoted only when sibling components or routes need it, which avoids premature folders and stores.
- Cross-remote state needs a shared singleton package registered in `createSharedConfig()`.
- Complex future needs can revisit the decision and record an exception in the docs and skill.
- Contributors have an explicit skill and Angular instructions that encode these rules.

## References

- [state-management.md](../../apps/showcase/docs/state-management.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- `.github/instructions/angular-instructions.md`
- Thread "Angular signals vs NgRx for large state"
