# Shared Widget Components

This guide covers where components shared by multiple widgets live and how to keep widgets decoupled from each other and from the host.
It applies the decision recorded in [ADR 0004](./adr/0004-shared-widget-libraries-and-toolkits.md).
For agent-facing rules, see the `widget-kit-manager`, `widget-manager`, `ds-manager`, `state-management`, `interop-manager`, `mock-services-manager`, and `styling-manager` skills.

## Placement

Choose the first location that fits:

| What you have                                                                             | Location                                                           | Package or project                   |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------ |
| Generic UI with no domain, workbench, or API knowledge                                    | `libs/design-system/<domain>`                                      | `@design-system/<domain>`            |
| Component used identically by multiple widgets with domain or workbench-adjacent behavior | `libs/widget-kit/<domain>`                                         | `@widget-kit/<domain>`               |
| Host-owned widget presentation chrome, window frame, and content layout                   | `libs/widget-frame`                                                | `@widget-frame/widget-frame`         |
| Shared domain models and API calls                                                        | `libs/<domain>-service`                                            | `@<domain>-service/<domain>-service` |
| Cross-widget messaging, app channels, or host commands                                    | `libs/interop`                                                     | `@interop/interop`                   |
| Widget contracts, metadata, shared widget seed state, and persisted widget state          | `libs/shared-state`                                                | `@shared-state/shared-state`         |
| Child component used by only one widget                                                   | `apps/widgets/<domain>/<widget-group>/<widget>/src/app/components` | widget local                         |
| Host-only composition                                                                     | `apps/showcase`                                                    | host                                 |

- Do not import one widget remote from another.
- Do not put shared widget components in `apps/showcase`, `@interop/interop`, `@shared-state/shared-state`, or another widget.
- Keep components that carry domain models, API calls, or workbench-adjacent behavior out of `@design-system/*`.

## Dependency direction

```mermaid
graph TD
  showcase["apps/showcase (host)"] --> widgets["apps/widgets/<domain>/<widget-group>/<widget>"]
  widgets --> kit["@widget-kit/<domain>"]
  widgets --> service["@<domain>-service (models + API calls)"]
  frame["@widget-frame/widget-frame (host-owned frame and content layout)"]
  widgets --> interop["@interop/interop (messaging and host commands)"]
  widgets --> state["@shared-state/shared-state (contracts and shared runtime state)"]
  widgets --> ds["@design-system/* (generic UI, tokens, styles)"]
  showcase --> interop
  kit --> service
  kit --> state
  kit --> ds
```

Widget-kit libraries may depend on design system packages, `@shared-state/shared-state`, service libraries, other widget-kit libraries, and framework-agnostic util libraries.
Widget-kit libraries must not depend on `apps/showcase`, widget remotes, or `@widget-frame/widget-frame`.
Service libraries, `@interop/interop`, and `@shared-state/shared-state` must not depend on design system UI components, widget-kit, widget remotes, or showcase; `@shared-state/shared-state` only imports the design system card icon tone type for its widget metadata contract.
Dependency direction is enforced by the `type:widget-remote` and `type:widget-lib` tags in `eslint.config.mjs`; see the canonical tag table in [design-system-development.md](./design-system-development.md#dependency-boundaries).

## Creating and registering a library

Create a package only when a second widget needs the same component or the shared behavior is explicitly required, one Nx library per domain or cohesive family rather than one per component.
Library layout, package configuration, shared config registration, and the `sharedPackages` registry record are documented in [widget-kit-library-setup.md](./widget-kit-library-setup.md).
Record the package in the owning project record and validate with `npx nx run projects:sync-codeowners` and `npx nx run projects:check`.

## API-backed shared components

- Keep domain models, fixtures, transport, and shared domain state in a service under `libs/<domain>-service`.
- Follow `mock-services-manager` for mock services: `@Service()` singleton, optional `HttpClient`, cold Observables, signal state, cloned records, the 1 to 3 second mock delay, and a `reset...()` method.
- Inject the domain service in the shared component; never inject `HttpClient` directly in a shared component.
- A service used only inside one shared component may start as an internal service in that widget-kit library and move to `libs/<domain>-service` when a second consumer appears or its state must be shared.
- Presentational shared components accept data through inputs and expose outputs.
- When the identical loading, error, and retry flow is the shared behavior, a data-aware shared component may own that flow through `resource()` or by subscribing to a domain service; components rendered inside widget remotes must avoid `rxResource()` because Module Federation does not share the internal Angular `rxjs-interop` chunks.
- A shared singleton service holds state shared by every widget instance that injects it.
- Keep per-widget mutable state in the widget or the component instance; when isolation is required, key data by widget identity or provider-scope the service per widget.

## Component stories

Every publicly exported Angular component from `libs/widget-kit/<domain>/src/index.ts` has a colocated `<component-file>.stories.ts` story file beside its source file.
A source file that exports multiple components can use one story file covering every exported component in that file.
Widget-kit stories use `Widget Kit/<Domain>/<Component>` titles, set `parameters.docs.description.component` with `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings, render components directly or through a story-only harness with `moduleMetadata`, wire outputs to `fn()` Actions spies, and cover meaningful states and mobile viewports.
Keep fixtures inline by default; shared fixtures, spies, providers, play helpers, and story-only harnesses live under `libs/widget-kit/<domain>/storybook/` outside `src`.
Do not import `@storybook/*` or `@workspace/storybook` from widget-kit runtime code, and exclude `*.stories.ts` from package `tsconfig.lib.json` builds.
See [storybook.md](./storybook.md) and `.agents/skills/widget-kit-manager/references/component-stories.md` for the full recipe.

## Shared toolkit and panel packages

Package APIs, key paths, and build outputs live in [shared-libraries.md](./workspace-projects/shared-libraries.md) and the package docs.
Agent-facing implementation rules for these families live in `.agents/skills/widget-kit-manager/references/toolkit-exemplars.md`.

- `@widget-kit/grid` is a composable AG Grid toolkit of controllers, helpers, rule packs, cells, overlays, and theming rather than a grid wrapper component; see [grid docs](../libs/widget-kit/grid/docs/index.md) and [ADR 0004](./adr/0004-shared-widget-libraries-and-toolkits.md).
- `@widget-kit/chat` owns chat-specific composition, including citation source lists and previews, over generic design system primitives and a consumer-owned `ChatTransport` boundary; see [chat docs](../libs/widget-kit/chat/docs/chat.md).
- `@widget-kit/chart` exposes the shared `WkChart` component and design-system Highcharts theme, licensing, date-axis, and state helpers; see [chart docs](../libs/widget-kit/chart/docs/index.md), [charts.md](./charts.md), and [ADR 0004](./adr/0004-shared-widget-libraries-and-toolkits.md).
- `@widget-kit/saved-views` exposes the shared `WkSavedViews` selector/action/dialog component and bounded saved-view validation helpers consumed by `core-filter`; see [saved views docs](../libs/widget-kit/saved-views/docs/saved-views.md).
- `@widget-kit/wizard` provides the shared `WkStepperDialog` shell, `WkStepperFlow` controller, and `wkStepContent` step templates for widget-owned stepper dialogs; see [wizard docs](../libs/widget-kit/wizard/docs/index.md).

## Keeping the host boundary clean

- Shared widget components take IDs, context, and data through inputs and report through outputs or `model()`.
- Widgets adapt shared component outputs to `onAction`, frame inputs, and channel identity.
- Shared widget components do not inject `SharedStateService`, `WidgetStateService`, or depend on `WidgetHostInputs` unless they are explicitly designed to accept identity inputs from the widget.
- Cross-widget communication uses the typed channels and clients in `@interop/interop`; shared components never add widget-specific contracts or defaults there.
- The host renders `app-widget-frame` around remote widget content; widget remotes use `app-widget-content` for content layout, and widget-kit components do not import `@widget-frame/widget-frame`.

## Promoting a widget-local component

1. Build the component in the widget that needs it first.
2. On a second consumer, choose the layer using the placement table: generic UI goes to the design system, domain-aware UI to widget-kit, API access to a service library, and host chrome to `widget-frame`.
3. Move the component, styles, and shared view models to the chosen library, and leave only widget-specific wrappers, inputs, and host intent mapping in the widget.
4. Replace the duplicate widget-local copies and imports.
5. When near-identical components differ only by labels or content, keep one configurable component with inputs and slots instead of forking.
6. Register any new shared runtime library or service in `createSharedConfig()`, and update docs, indexes, and READMEs.
7. Add or update the package's `sharedPackages` registry record in the owning project, including maintainers, reviewers, supported consumers, compatibility window, and consumer validation commands, then run `npx nx run projects:sync-codeowners` and `npx nx run projects:check`; see [widget-kit-library-setup.md](./widget-kit-library-setup.md#shared-package-registry-records).

## Responsive and touch behavior

- Shared widget components render in the compact stacked feed below `lg`, so let content fill the available width and avoid fixed desktop widths or fixed-height assumptions.
- Wrap or scroll toolbars, filters, action rows, tables, and lists at narrow widths instead of hiding essential controls behind hover or overflow.
- Use design system primitives and mixins for touch targets, form text sizes, hover gating, safe areas, and breakpoints; keep tables, lists, and grids usable on coarse pointers, with viewport-contained overlays and internal scrolling; see [mobile-instructions.md](../.github/instructions/mobile-instructions.md).

## Validation

```sh
npm run lint:styles
npx nx run-many -t lint -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
npx nx run-many -t build -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
npm run storybook:docs:check
npx nx run design-system:build-storybook
npm run test:deploy-storybook
npm run docs:check
```

Confirm `@nx/enforce-module-boundaries` reports no imports of showcase or widget remotes in the new library and no widget-to-widget imports.
Serve showcase with each consuming widget remote and verify the shared component in the host and in standalone previews at `sm`, `md`, and `lg` density, in every token library, and in both color schemes.
Verify loading, error, retry, empty, keyboard focus, accessible names, and reduced motion states.
Verify coarse-pointer portrait and landscape mobile behavior in narrow containers, including 44px touch targets, 16px text-entry text, viewport-contained overlays, and no horizontal overflow.

## Release and versioning

Add release configuration and update [local-registry.md](./local-registry.md) only when publishing is explicitly decided.
Each shared package records its compatibility window and consumer validation commands in the project registry so maintainers document deprecations, keep supported consumers building and linting, and give consuming teams a migration window before removing public APIs.
`createSharedConfig()` shares workspace libraries as singletons with `requiredVersion: "^0.0.0"`, and the host and remotes set the `loaded-first` share strategy in their Module Federation config.
Before remotes with different widget-kit versions are deployed independently, decide the shared library versioning and compatibility policy; see [widget-kit-library-setup.md](./widget-kit-library-setup.md#shared-package-registry-records).
