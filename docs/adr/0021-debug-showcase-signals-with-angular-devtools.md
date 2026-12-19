# ADR 0021: Debug Showcase Signals with Angular DevTools

## Status

Accepted

## Date

2026-12-19

## Scope

- `showcase`
- `widget`
- State debugging and developer tooling

## Context

A user asked how to debug showcase state without a Redux DevTools extension.
NgRx provides a Redux extension because all changes flow through one action stream, while [ADR 0010](./0010-state-management-with-signals-and-services.md) deliberately avoids NgRx and a global store.
Showcase state is spread across component signals, route-scoped feature stores, core singleton services, and shared runtime services, so a human needs a way to navigate both the reactive graph and service ownership.
Angular DevTools supports a live signal graph, component inspection, an injector tree, a router tree, and profiling for development builds.

## Decision

Use Angular DevTools as the primary state debugging tool instead of adopting NgRx for devtools.
Use the Components signal graph for component-owned state and remote widget state, the Injector Tree for service instances, the Router Tree for route-scoped provider lifetime, and the Profiler for change detection cost.

Assign `debugName` options to host and widget signals, computeds, linked signals, effects, and resources so signal graph nodes have readable labels.
Use a component or service camelCase prefix plus the property name, such as `workbench.widgets`, `userApps.favouriteAppIds`, `shell.applyRoute`, and `statsWidget.status`.

Install a dev-only console bridge from `AppShell` through `installShowcaseDebugBridge()` in `shell/utils/debug-bridge.ts`.
Guard the bridge with `isDevMode()`, expose it as `globalThis.__showcase`, and remove it when the shell is destroyed.
The bridge exposes `auth`, `access`, `workbench`, `userApps`, `sharedState`, `catalog`, `designSystem`, and `preferences` for console inspection and intent-method calls.

Document the workflow in `apps/showcase/docs/state-management.md` and the `state-management` skill:

- Use Angular DevTools signal graph watch, breakpoint, and upstream or downstream actions to trace reactive changes.
- Use Injector Tree provider logging to reach root and route-scoped service instances.
- Use `__showcase` for direct console inspection of public signals and intent methods in development.
- Use breakpoints or logpoints on intent methods as the action log for persisted mutations.
- Inspect backend state in `tmp/local-backend/state.json` or through `/api/me/*` endpoints.

Keep the debugging approach additive and dev-only; do not add a global application store or NgRx for debugging.

## Alternatives considered

- **Adopt NgRx Store or NgRx SignalStore for Redux DevTools** - rejected because ADR 0010 explicitly avoids a global store and the debugging need does not justify changing the state model.
- **Build a custom in-app state inspector panel** - rejected as unnecessary because Angular DevTools, the injector tree, and a small console bridge cover navigation and inspection.
- **Expose a debug bridge unconditionally** - rejected because production pages should not expose service instances or mutation methods on `globalThis`.
- **Rely on `console.log` and `effect()` logging as the primary workflow** - rejected because it is noisy and requires temporary code edits; signal graph watching and logpoints are cleaner.
- **Leave services inaccessible from the console and use only component inspection** - rejected because service-owned state and intent methods are the core of showcase state.

## Consequences

- Signal graphs show readable names for host services, shell components, dialogs, menus, and widget remotes.
- Developers can inspect state and call intent methods from the console with `__showcase` in development builds only.
- No production behavior or payload changes are introduced.
- New signals, computeds, linked signals, and effects should keep a `debugName`, and new debug helpers must stay behind `isDevMode()`.

## References

- [ADR 0010: State Management with Signals and Services](./0010-state-management-with-signals-and-services.md)
- [ADR 0020: Persist Showcase State in a Local Backend](./0020-persist-showcase-state-in-backend.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- `apps/showcase/src/app/shell/utils/debug-bridge.ts`
- `apps/showcase/src/app/shell/shell.ts`
- `.agents/skills/state-management/SKILL.md`
- Thread "Debugging showcase state and backend persistence"
