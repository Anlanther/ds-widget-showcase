---
name: widget-kit-manager
description: Creates, moves, and refactors shared widget components under libs/widget-kit, keeping widget remotes decoupled through type:widget-lib boundaries, explicit inputs and slots, and domain services for API calls. Use when a component is duplicated or shared by multiple widgets, when promoting a widget-local component, or when choosing between design system, widget-kit, widget-frame, and service placement.
---

# Widget Kit Manager

This skill owns shared widget component libraries under `libs/widget-kit` and the promotion of widget-local components into them.
The guiding principle is to share code through libraries, never by importing one widget from another, and to keep transport and host context at the boundaries.

Read `AGENTS.md`, `.github/instructions/angular-instructions.md`, and `.github/instructions/mobile-instructions.md` first; read `.github/instructions/nx-instructions.md` when touching Nx project configuration, `.github/instructions/dates-instructions.md` when touching date or time behavior, and `.github/instructions/test-ids-instructions.md` when adding or changing `data-test` attributes.
Read `docs/adr/0006-shared-widget-libraries-and-grid-toolkit.md`, `docs/shared-widget-components.md`, and `docs/design-system.md` before placing, creating, or moving shared widget components.
Shared domain services belong to `mock-services-manager` and `state-management`, interop messaging, channels, and host commands to `interop-manager`, generic design system primitives to `ds-manager`, widget remotes and workbench wiring to `widget-manager`, shared SCSS and styling rules to `styling-manager`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, and decision records to `adr-creator`.
Every path is relative to the project root.

## 1. Decide placement

Choose the first option that fits:

1. Generic UI with no domain, workbench, or API knowledge: `@design-system/<domain>` through `ds-manager`.
2. Component needed identically by two or more widgets with domain or workbench-adjacent behavior: `libs/widget-kit/<domain>`.
3. Widget shell chrome tied to `WidgetChromeInputs` or `WidgetAction`: `@widget-frame/widget-frame` through `widget-manager`.
4. Domain models and API calls: `libs/<domain>-service` through `mock-services-manager`.
5. Cross-widget messaging, app channels, or host commands: `libs/interop` through `interop-manager`.
6. Widget contracts, metadata, non-persisted seed state, or generic persisted widget state: `@shared-state/shared-state` through `state-management`.
7. Single-widget child component: keep it in its own folder under `apps/widgets/<domain>/<widget-name>/src/app/components/<child>/`; the main widget component stays at `apps/widgets/<domain>/<widget-name>/src/app/<widget-name>.{ts,html,scss}`.

Do not create a widget-kit package before a second consumer exists or the shared behavior is an explicit requirement.
Do not import one widget remote from another, and do not put shared widget components in `apps/showcase`, `@interop/interop`, `@shared-state/shared-state`, or `@design-system/*`.

## 2. Create a library when needed

Group components by domain or cohesive family, one Nx library per family, not one per component.
Mirror `libs/widget-frame` for the package layout and build setup:

- `libs/widget-kit/<domain>/project.json` with name `widget-kit-<domain>`, tags `["scope:widgets", "type:widget-lib"]`, and an `@nx/angular:package` build target writing to `dist/libs/widget-kit/<domain>`.
- `ng-package.json` with `dest: "../../dist/libs/widget-kit/<domain>"`, `entryFile: "src/index.ts"`, and `lib.styleIncludePaths: ["../../design-system/styles/scss"]` when the library uses `@design-system/styles`.
- `package.json` with `@widget-kit/<domain>`, peer dependencies for Angular, the design system packages it uses, and any external runtime such as AG Grid, and `sideEffects: false`; declare `@date-service/date-service` when the library handles date or time values.
- `tsconfig.json`, `tsconfig.lib.json`, `tsconfig.lib.prod.json`, `src/index.ts`, `README.md`, `docs/index.md`, and a component doc following the package docs layout.
- A `tsconfig.base.json` path alias `@widget-kit/<domain>` to `./libs/widget-kit/<domain>/src/index.ts`.
- An entry in `createSharedConfig()` in `tools/module-federation/shared.ts` for `@widget-kit/<domain>` so the host and remotes share one module identity and one service instance.
- `wk-` selectors and `Wk` class names.

Record the package in the owning project's `sharedPackages` array in `configuration/projects/<project-id>.json` with `package`, `path`, `maintainers`, `reviewers`, `supportedConsumers`, `compatibilityWindow` (for example `Two minor releases`) and `consumerValidation` commands, then run `npx nx run projects:sync-codeowners` and `npx nx run projects:check`.
`projects:check` fails when any `libs/widget-kit/<family>` package lacks a record, when a package name or path is duplicated, when its `package.json` name differs, or when a supported consumer is not a registered project.
Update the root `docs/index.md` Packages group and the workspace project docs when the package is added.
Do not add release or publishing configuration unless publishing is explicitly decided; widget-kit packages start as workspace libraries like `libs/widget-frame`.

## 3. Implement the shared component

- Use signal `input()`, `output()`, `model()`, `computed()`, and content projection slots, with `.ts`, `.html`, and `.scss` files.
- Accept IDs, context, and data through inputs and emit outputs; do not inject widget state services or depend on `WidgetHostInputs`.
- Let each widget adapt shared outputs to `onAction`, frame inputs, and channel identity.
- Use `@design-system/*` primitives and `@design-system/styles` mixins; keep local SCSS to composition and verify density, token libraries, light and dark schemes, accessibility, focus, and reduced motion.
- Keep shared components responsive inside narrow containers and in the compact stacked widget feed: avoid fixed widths, wrap toolbars and action rows, keep touch targets and form text sizes from the design system, gate hover styling, and do not rely on hover-only actions.
- Keep tables, lists, and grids usable on coarse pointers and narrow widths; verify viewport containment, scrolling, and touch target sizes with mobile emulation.
- When the component needs API data, inject a domain service from `libs/<domain>-service` or an internal service; never inject `HttpClient` directly.
- When an async flow is part of shared behavior, expose loading, error, and retry states. Prefer domain-service Observables or `resource()` with `firstValueFrom` for components that render inside widget remotes; avoid `rxResource()` there because Module Federation does not share the internal Angular `rxjs-interop` chunks. Host code may use `rxResource()`.
- Keep per-widget mutable state in the widget or component instance; shared singleton service state is for intentionally shared data.
- Add stable `data-test` attributes to interactive and asserted elements following `.github/instructions/test-ids-instructions.md`, and accept or forward test attributes through component hosts where shared components render the target element.
- Use `injectInterop` from `@interop/interop` or generic `@shared-state/shared-state` contracts only when the widget supplies identity; do not add widget-specific types or defaults to a shared library.
- Use `DateService` from `@date-service/date-service` for all date and time logic and `dsDate` from `@design-system/pipes` for template date formatting; never use native Date APIs or direct Luxon, and keep Angular `DatePipe` to templates only.

## 3a. Composable toolkits in widget-kit

Not every widget-kit export is a rendered component.
Prefer a composable toolkit of controllers, pure helpers, rule packs, shared cell renderers, theme values, and explicit bindings over a wrapper component or general directive when widgets need to own their third-party surface.

The exemplar is `@widget-kit/grid` in `libs/widget-kit/grid`:

- Widgets render `<ag-grid-angular>` directly and register only the AG Grid modules each grid uses.
  Never add a grid wrapper component, a general grid directive, or a global module bundle.
- The toolkit owns serializable column specs and shared rule packs, `GridStateController`, `GridEditController`, `GridInfiniteQueryController`, filter translation, shared cells and overlays, the design-system AG Grid theme and pagination theme part, and locale and pagination configuration.
- Date and datetime column formatting and date filter value handling use `DateService`; AG Grid `DateFilterModule` and `agDateColumnFilter` remain filter configuration names.
- Grids using `GridStateController` register `EventApiModule`; grids binding `dsGridLocaleText` or pagination locale text register `LocaleModule`; client grids using the `pageNumbers` panel register `PaginationPageNumbersModule`.
- Grid state keys come from `gridStateKey({ appId, workspaceId, widgetId, gridId })` in `@widget-kit/grid`, while storage is owned by showcase through `WidgetStateService` and `WidgetStateStore`.
- AG Grid Enterprise stays opt-in per grid; `AG_GRID_LICENSE_KEY` is supplied at build time through `createFederationOverrides()` and never committed.
- Read `libs/widget-kit/grid/docs/index.md` and [ADR 0006](../../../docs/adr/0006-shared-widget-libraries-and-grid-toolkit.md) before changing grid APIs.

The second exemplar is `@widget-kit/chat` in `libs/widget-kit/chat`:

- Design system generic primitives (`ds-message-bubble`, `ds-typing-indicator`, `ds-composer`) compose into chat-specific components such as `wk-message-list`, `wk-message-actions`, `wk-markdown`, `wk-conversation-list`, and `wk-attachment-list`.
- `ChatTransport` and `WK_CHAT_TRANSPORT` are the consumer-owned streaming boundary; `@widget-kit/chat` depends on chat models from `@chat-service/chat-service` and on `@date-service/date-service`, and never calls `HttpClient` directly.
- Markdown rendering, sanitization, lazy syntax highlighting, and markdown SCSS stay in `wk-markdown`; do not add global markdown CSS or provider SDK types.
- Read `libs/widget-kit/chat/docs/chat.md` before changing chat APIs.

Another live component exemplar is `@widget-kit/instrument` in `libs/widget-kit/instrument`:

- `WkInstrumentPanel` subscribes to the typed `research.instrument-selected.v1` contract using the widget-supplied `InteropIdentity`, exposes `selectedInstrumentId` as a two-way model, renders shared no-selection, loading and retry states, and projects consumer content through `ng-content`.
- Each consumer keeps its domain service, access checks and result/missing-data content in the widget; the panel never resolves domain data or publishes messages.
- `issuer-research` maintains the package, `portfolio-exposure` is a cross-domain supported consumer, and both are recorded in the registry with reviewer and consumer-validation expectations.
- Read `libs/widget-kit/instrument/docs/instrument.md` before changing the panel contract.

The third exemplar is `@widget-kit/chart` in `libs/widget-kit/chart`:

- Unlike `@widget-kit/grid`, the chart toolkit intentionally exposes a shared `WkChart` component (`wk-chart`) so widgets inherit Highcharts lifecycle, resize, theme updates, loading, accessibility, and cleanup; do not add a second chart wrapper.
- `WkChart` imports Highcharts v13 ESM and registers `accessibility` and `no-data-to-display` modules once; keep shared module registration in `chart-modules.ts` and share the exact specifiers and package in `createSharedConfig()`.
- `createDsChartPalette()`, `createDsChartTheme()`, and `resolveChartOptions()` own design-system chart styling and common rules; widgets pass domain `WkChartOptions` only.
- Keep Highcharts credits enabled by default through `WK_CHART_LICENSE_ACTIVE` and `provideWkChartConfig()`; never disable credits without a license.
- `chartStateKey()` and `ChartStateController` persist series visibility, pie point visibility, and x-axis zoom through the generic `WidgetStateService`; never add chart state types to `@shared-state/shared-state`.
- `createDsChartDateTimeLabelFormatter()` routes datetime axis formatting through `DateService`.
- Read `libs/widget-kit/chart/docs/index.md` and [ADR 0021](../../../docs/adr/0021-highcharts-chart-toolkit.md) before changing chart APIs.

## 4. Promote a widget-local component

1. Confirm the component is reusable by a second widget and choose its layer using Step 1.
2. Move the component, styles, and shared view models to the target library, and keep widget-specific wrappers in the widget.
3. Replace the duplicate widget-local copies and imports.
4. If the component needs shared data, extract or extend a domain service and register it in `createSharedConfig()`.
5. When near-identical components differ only by labels or content, keep one configurable component with inputs and slots instead of forking.
6. Update widget metadata and docs only when widget behavior changes.
7. Add or update the package's `sharedPackages` registry record, supported consumer list, compatibility window and consumer validation commands, then run `npx nx run projects:sync-codeowners` and `npx nx run projects:check`.

## 5. Validate

1. Run style lint and affected checks:

    ```sh
    npm run lint:styles
    npx nx run projects:check
    npx nx run-many -t lint -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
    npx nx run-many -t build -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
    ```

    Run the record's `consumerValidation` commands for every supported consumer, for example `npm run test:visual -- tests/research-workspace.spec.ts` for `@widget-kit/instrument`.

2. Confirm `@nx/enforce-module-boundaries` reports no imports of showcase or widget remotes in the new library and no widget-to-widget imports.
3. Serve showcase with each consuming widget remote and verify the shared component in the host and in standalone previews at `sm`, `md`, and `lg` density, in every token library, and in both color schemes.
4. Verify loading, error, retry, empty, keyboard focus, accessible names, and reduced motion states.
5. Verify coarse-pointer portrait and landscape mobile behavior in narrow containers, including 44px touch targets, 16px form text, viewport-contained overlays, and no horizontal overflow.
6. For grid changes, run `tests/core-grid.spec.ts`, keep AG Grid development validations enabled in development, treat AG Grid console errors and warnings as failures, and verify edited definitions and pagination against `ds-paginator`.
7. For chart changes, run `npx nx run widgets-core-chart:e2e` and affected chart specs, verify chart modes, theme and density updates, persisted state, credits, and mobile sizing, and treat Highcharts console errors and warnings as failures.
8. Update docs with `doc-manager`, package README with `readme-manager`, and the widget-kit references when conventions change.

## 6. Report

- Chosen placement and why.
- Files added, moved, or changed, including exports, services, shared config, path alias, registry `sharedPackages` record, docs, and READMEs.
- Duplicate widget-local code removed and supported consumers validated.
- Validation performed and any visual or runtime checks not run.
