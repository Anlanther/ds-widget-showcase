# Shared Widget Components

This guide covers where components shared by multiple widgets live and how to keep widgets decoupled from each other and from the host.
It applies the decision recorded in [ADR 0028](./adr/0028-place-shared-widget-components-in-widget-kit-libraries.md).
For agent-facing rules, see the `widget-kit-manager`, `widget-manager`, `ds-manager`, `state-management`, `mock-services-manager`, and `styling-manager` skills.

## Placement

Choose the first location that fits:

| What you have                                                                             | Location                                 | Package or project                    |
| ----------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------- |
| Generic UI with no domain, workbench, or API knowledge                                    | `libs/design-system/<domain>`            | `@design-system/<domain>`             |
| Component used identically by multiple widgets with domain or workbench-adjacent behavior | `libs/widget-kit/<domain>`               | `@widget-kit/<domain>`                |
| Widget shell chrome tied to the host contract                                             | `libs/widget-frame`                      | `@widget-frame/widget-frame`          |
| Shared domain models and API calls                                                        | `libs/<domain>-service`                  | `@<domain>-service/<domain>-service>` |
| Generic host-remote contracts, channels, or cross-widget state                            | `libs/shared-state`                      | `@shared-state/shared-state`          |
| Component used by only one widget                                                         | `apps/widgets/<name>/src/app/components` | widget local                          |
| Host-only composition                                                                     | `apps/showcase`                          | host                                  |

- Do not import one widget remote from another.
- Do not put shared widget components in `apps/showcase`, `@shared-state/shared-state`, or another widget.
- Keep components that carry domain models, API calls, or workbench-adjacent behavior out of `@design-system/*`.

## Dependency direction

```mermaid
graph TD
  showcase["apps/showcase (host)"] --> widgets["apps/widgets/#lt;name#gt;"]
  widgets --> kit["@widget-kit/#lt;domain#gt;"]
  widgets --> service["@#lt;domain#gt;-service (models + API calls)"]
  widgets --> frame["@widget-frame/widget-frame (widget shell and host chrome)"]
  kit --> service
  kit --> ds["@design-system/* (generic UI, tokens, styles)"]
```

Widget-kit libraries may depend on design system packages, `@shared-state/shared-state`, service libraries, other widget-kit libraries, and framework-agnostic util libraries.
Widget-kit libraries must not depend on `apps/showcase`, widget remotes, or `@widget-frame/widget-frame`.
Service libraries and `@shared-state/shared-state` must not depend on `@design-system/*` UI packages, widget-kit, widget remotes, or showcase.
Dependency direction is enforced by the `type:widget-remote` and `type:widget-lib` tags in `eslint.config.mjs`; see the canonical tag table in [design-system-development.md](./design-system-development.md#dependency-boundaries).

## Creating a widget-kit library

Create a package only when a second widget needs the same component or the shared behavior is explicitly required.
Keep the component in `apps/widgets/<widget-name>/src/app/components/` until then.
Group components by domain or cohesive family, one Nx library per family, not one per component.

Mirror `libs/widget-frame` for the package layout and build setup:

- `libs/widget-kit/<domain>/project.json` with name `widget-kit-<domain>`, tags `["scope:widgets", "type:widget-lib"]`, and an `@nx/angular:package` build target writing to `dist/libs/widget-kit/<domain>`.
- `libs/widget-kit/<domain>/ng-package.json` with `dest: "../../dist/libs/widget-kit/<domain>"`, `entryFile: "src/index.ts"`, and `lib.styleIncludePaths: ["../../design-system/styles/scss"]` when the package uses `@design-system/styles`.
- `libs/widget-kit/<domain>/package.json` with the package name `@widget-kit/<domain>`, Angular and design system peer dependencies, and `sideEffects: false`.
- `tsconfig.json`, `tsconfig.lib.json`, `tsconfig.lib.prod.json`, `src/index.ts`, `README.md`, `docs/index.md`, and a component doc following the package docs layout.
- A `tsconfig.base.json` path alias `@widget-kit/<domain>` to `./libs/widget-kit/<domain>/src/index.ts`.
- An entry in `createSharedConfig()` in `tools/module-federation/shared.ts` for `@widget-kit/<domain>` so the host and remotes share one module identity and one service instance.
- `wk-` selectors and `Wk` class names.

Add the package to the root `docs/index.md` Packages group and the workspace project docs when it is created.
Do not add release or publishing configuration unless publishing is explicitly decided; widget-kit packages start as workspace libraries like `libs/widget-frame`.

## API-backed shared components

- Keep domain models, fixtures, transport, and shared domain state in a service under `libs/<domain>-service`.
- Follow `mock-services-manager` for mock services: `@Service()` singleton, optional `HttpClient`, cold Observables, signal state, cloned records, the 1 to 3 second mock delay, and a `reset...()` method.
- Inject the domain service in the shared component; never inject `HttpClient` directly in a shared component.
- A service used only inside one shared component may start as an internal service in that widget-kit library and move to `libs/<domain>-service` when a second consumer appears or its state must be shared.
- Presentational shared components accept data through inputs and expose outputs.
- When the identical loading, error, and retry flow is the shared behavior, a data-aware shared component may own that flow through `rxResource`.
- A shared singleton service holds state shared by every widget instance that injects it.
- Keep per-widget mutable state in the widget or the component instance; when isolation is required, key data by widget identity or provider-scope the service per widget.

## Keeping the host boundary clean

- Shared widget components take IDs, context, and data through inputs and report through outputs or `model()`.
- Widgets adapt shared component outputs to `onAction`, frame inputs, and channel identity.
- Shared widget components do not inject `SharedStateService` or depend on `WidgetHostInputs` unless they are explicitly designed to accept identity inputs from the widget.
- Cross-widget communication uses the typed channels in `@shared-state/shared-state`; shared components never add widget-specific contracts or defaults there.
- Each widget renders `app-widget-frame` around shared content; widget-kit components do not import `@widget-frame/widget-frame`.

## Promoting a widget-local component

1. Build the component in the widget that needs it first.
2. On a second consumer, choose the layer using the placement table: generic UI goes to the design system, domain-aware UI to widget-kit, API access to a service library, and host chrome to `widget-frame`.
3. Move the component, styles, and shared view models to the chosen library, and leave only widget-specific wrappers, inputs, and host intent mapping in the widget.
4. Replace the duplicate widget-local copies and imports.
5. When near-identical components differ only by labels or content, keep one configurable component with inputs and slots instead of forking.
6. Register any new shared runtime library or service in `createSharedConfig()`, and update docs, indexes, and READMEs.

## Validation

```sh
npm run lint:styles
npx nx run-many -t lint -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
npx nx run-many -t build -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
```

Confirm `@nx/enforce-module-boundaries` reports no imports of showcase or widget remotes in the new library and no widget-to-widget imports.
Serve showcase with each consuming widget remote and verify the shared component in the host and in standalone previews at `sm`, `md`, and `lg` density, in every token library, and in both color schemes.
Verify loading, error, retry, empty, keyboard focus, accessible names, and reduced motion states.

## Release and versioning

Widget-kit packages start as workspace libraries like `libs/widget-frame`; add release configuration and update `docs/local-registry.md` only when publishing is explicitly decided.
`createSharedConfig()` shares workspace libraries with `requiredVersion: "^0.0.0"` and the `loaded-first` strategy.
Before remotes with different widget-kit versions are deployed independently, decide the shared library versioning and compatibility policy.
