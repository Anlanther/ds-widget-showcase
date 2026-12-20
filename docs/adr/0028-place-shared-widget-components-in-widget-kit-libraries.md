# ADR 0028: Place Shared Widget Components in Widget Kit Libraries

## Status

Accepted

Amended by [ADR 0032](./0032-keep-main-widget-component-at-app-root.md) for local widget component placement.

## Date

2026-12-20

## Scope

- `widget`
- `showcase`
- `design-system`
- `shared-state`
- `widget-kit`
- `services`

## Context

Widgets are independently deployable Module Federation remotes under `apps/widgets`, and widget remotes cannot import showcase code or each other without coupling their builds and releases.
Nx applications under `apps/` are deployable units, while shared components are code dependencies consumed by those deployables and should not acquire an independent build, bootstrap, route, or deployment lifecycle.
Multiple widgets will need identical components, ranging from simple presentational pieces to complex components that load their own data through APIs.
The workspace already has homes for generic design system primitives in `@design-system/*`, widget shells in `@widget-frame/widget-frame`, generic host and remote contracts in `@shared-state/shared-state`, and async domain services in `libs/*-service`.
None of these owns a general shared widget component that carries domain or workbench-adjacent behavior while remaining independent of any widget remote and of the host.
The current `type:widget` tag is shared by widget remotes and `libs/widget-frame`, so the Nx module boundary rules allow one widget to depend on another.
Shared components that fetch data also need a data ownership rule so transport, mock data, and shared versus per-instance state do not leak into component classes.
The goal is a placement model that keeps shared code reusable, keeps widgets decoupled and independently deployable, and still supports complex data-backed components.

## Decision

1. Add a shared widget component layer under `libs/widget-kit/<domain>` with package name `@widget-kit/<domain>` and Nx project name `widget-kit-<domain>`.
    - Package shared components as buildable Angular libraries, not as applications or Module Federation remotes; widgets and the host consume them as libraries through path aliases and the shared Module Federation runtime.
    - Use this layer for components that two or more widgets need identically and that contain widget-domain or workbench-adjacent behavior but are not the widget shell chrome.
    - One Nx library per cohesive component family or domain, following the `libs/design-system/<domain>` grouping rule; do not create one library per component.
    - Start with a single domain package for the first real shared component and add another domain package only when its ownership, dependencies, or release cadence justify it.
    - Mirror the `libs/widget-frame` package setup with ng-packagr, public `src/index.ts`, docs, README, Sass include paths, and `@design-system/styles` consumption.
    - Use `wk-` selectors and `Wk` class names to distinguish shared widget components from `ds-` design system primitives and `app-` widget and showcase components.
2. Keep generic, product-agnostic UI in `@design-system/<domain>`.
    - Components with no widget, domain, workbench, or API knowledge belong in the matching design system domain library, with Storybook stories and density, token, theme, and accessibility coverage.
    - Do not move a component into widget-kit only because widgets use it; use widget-kit only when the component carries widget-domain or workbench-adjacent behavior.
3. Keep widget shell chrome and host-contract UI in `@widget-frame/widget-frame`.
    - Shared widget components render widget content and do not import `@widget-frame/widget-frame`; each widget keeps rendering `app-widget-frame` around the shared content.
4. Put shared domain data and API access in `libs/<domain>-service`.
    - Shared services follow the existing `order-service` pattern: `@Service()` singleton, optional `HttpClient`, cold Observables, signal state, mock fixtures with the 1 to 3 second delay, cloning of emitted records, and a reset method.
    - `@widget-kit/<domain>` components inject the domain service instead of calling `HttpClient` directly.
    - A service used only inside one shared component may begin as an internal service in that widget-kit library and move to `libs/<domain>-service` when a second consumer appears or its state must be shared.
    - Data-aware shared components may own the identical loading, error, and retry flow through `rxResource`, while presentational shared components accept data through inputs and expose outputs.
    - Per-widget mutable state stays in the widget or the component instance; a shared singleton service holds only state that is intentionally shared across widgets, or its state is keyed or provider-scoped per widget instance.
5. Keep the dependency direction one-way and enforce it with tags.
    - Widget remotes depend on `@widget-kit/*`, `@widget-frame/widget-frame`, `@design-system/*`, `@shared-state/shared-state`, `@<domain>-service/*`, and framework-agnostic util libraries.
    - Widget-kit libraries depend only on design system packages, `@shared-state/shared-state`, service libraries, other widget-kit libraries, and framework-agnostic util libraries; they never depend on showcase, widget remotes, or `@widget-frame/widget-frame`.
    - Service libraries and `@shared-state/shared-state` never depend on `@design-system/*` UI packages, widget-kit, widget remotes, or showcase.
    - Shared widget components keep host and widget context at their boundary through inputs, outputs, `model()`, and content projection; widgets adapt those outputs to `onAction` and frame inputs.
    - Cross-widget communication uses typed `@shared-state/shared-state` channels and generic contracts, not imports between widgets; widget-specific state types and defaults stay inside each widget.
    - Split the current `type:widget` tag into `type:widget-remote` for `apps/widgets/*` and `type:widget-lib` for `libs/widget-frame` and `libs/widget-kit/**`, extending the boundary scheme in ADR 0005, and update `@nx/enforce-module-boundaries` so neither tag can depend on `type:widget-remote` or `type:app`.
    - Update the widget generator and project templates to assign `type:widget-remote` to new remotes.
6. Register every new `@widget-kit/*` Angular library and every shared service library in `createSharedConfig()` in `tools/module-federation/shared.ts` so the host and remotes resolve one module identity and one service instance.
7. Promote components only when reuse is real.
    - Keep a component in `apps/widgets/<widget-name>/src/app/components/` until a second widget needs the same component or the shared behavior is an explicit requirement.
    - On promotion, move the component and its styles to the matching shared layer, replace widget-local copies, and keep only widget-specific wrappers, inputs, and host intent mapping in the widget.
    - When near-identical components differ only by labels or content, keep one configurable component with slots and inputs instead of forking.

## Alternatives considered

- **Put shared widget components in the design system** - rejected because the design system must remain product-agnostic and must not own domain models, API calls, workbench behavior, or widget-specific state.
- **Import a component from one widget remote into another** - rejected because it couples independent builds and deployments, breaks remote isolation, and conflicts with ADR 0007.
- **Create a dedicated shared UI app or Module Federation remote that exposes the components and load them at runtime** - rejected because an app is a deployable unit with its own bootstrap and deployment lifecycle, and loading shared UI from a remote would make widget rendering depend on another remote being available, discovered, and version-compatible; libraries already share one module and service identity through `createSharedConfig()` while keeping build-time type safety and per-widget dependency edges.
- **Duplicate identical components in each widget** - rejected because markup, styles, accessibility, and data behavior diverge and repeated fixes multiply; single-consumer components stay local instead.
- **Put shared components in `@shared-state/shared-state`** - rejected because that package owns generic contracts and cross-remote state, not Angular UI, and would pull widget-specific state into a shared package.
- **Put shared components in showcase and import them from widgets** - rejected because remotes cannot depend on the host application and would become coupled to one host build.
- **Use one large shared widget component library for everything** - rejected because unrelated domains would share one dependency graph and release boundary; one package per cohesive domain family matches the existing design system structure, while a single initial package is acceptable until a second family exists.
- **Create one Nx library per shared component** - rejected because it adds project overhead without ownership or dependency isolation benefits.
- **Require all shared components to be purely presentational** - rejected because an identical data-backed component that owns its loading, error, and retry flow is a valid shared unit; transport still stays in a service rather than in the component.
- **Embed `HttpClient` calls directly in shared components** - rejected because it couples UI to transport, bypasses the service and mock rules, and makes state sharing and testing harder.
- **Keep one `type:widget` tag for remotes and libraries** - rejected because it allows widget-to-widget imports in the module boundary configuration.

## Consequences

- Widgets can share complex components without importing each other or the host, and the boundary is enforced by Nx tags instead of convention.
- Shared components need no remote manifest entries, remote loading states, or host discovery; they are consumed as libraries through the existing shared runtime.
- Generic primitives still belong to the design system, and domain-aware shared components gain an explicit home that is not the design system, the host, or a single widget.
- Shared components with API calls keep transport in reusable domain services, so widgets and components can use the same data, mock rules, and loading state patterns.
- Shared singleton services expose shared state across widgets; components that need per-widget isolation must use inputs, keys, or provider scoping deliberately.
- Every new `@widget-kit/*` package requires a path alias, shared runtime registration, boundary tags, docs, and README.
- Independent deployment of remotes with different shared library versions needs a versioning decision later because `createSharedConfig()` currently shares workspace libraries with `requiredVersion: "^0.0.0"` and the `loaded-first` strategy, so the first loaded version can satisfy every remote.
- The widget generator, `widget-manager`, `widget-kit-manager`, `ds-manager`, `state-management`, `mock-services-manager`, and `styling-manager` skills, instruction files, and root workspace docs describe the new layer.

## References

- [ADR 0005: Enforce Design System Dependency Boundaries](./0005-enforce-design-system-dependency-boundaries.md)
- [ADR 0007: Use Module Federation per Widget Remote](./0007-use-module-federation-per-widget-remote.md)
- [ADR 0008: Share Runtime Singletons Across Remotes](./0008-share-runtime-singletons-across-remotes.md)
- [ADR 0009: Use Typed Widget Contract and Shared State](./0009-use-typed-widget-contract-and-shared-state.md)
- [ADR 0026: Use a Shared Widget Frame for Widget Shells](./0026-use-shared-widget-frame-for-widget-shells.md)
- [ADR 0027: Share Styling Through a Styles Package and Primitives](./0027-share-styling-through-styles-package-and-primitives.md)
- [widget-frame.md](../../libs/widget-frame/docs/widget-frame.md)
- [shared-widget-components.md](../shared-widget-components.md)
- [order-service.md](../../libs/order-service/docs/order-service.md)
- [shared.ts](../../tools/module-federation/shared.ts)
- [eslint.config.mjs](../../eslint.config.mjs)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [widget-kit-manager skill](../../.agents/skills/widget-kit-manager/SKILL.md)
