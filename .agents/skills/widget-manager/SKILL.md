---
name: widget-manager
description: Creates, moves, renames, and edits showcase workbench widgets, each packaged as an independently deployable Module Federation remote under apps/widgets/<domain>/<widget> and rendered by showcase through the shared Angular runtime. Covers the nested remote layout with models and constants, registry-backed generation, module federation config, stable IDs across moves, token-driven styling across token libraries and densities, workbench registration, compact mobile layout, validation, and widget-specific conventions. Use when creating, editing, moving, renaming, or refactoring a widget in apps/widgets/<domain>/<widget> or apps/showcase/src/app/features/workbench. Shared components used by multiple widgets belong to widget-kit-manager and libs/widget-kit; never import a component from another widget.
---

# Widget Manager

This skill owns showcase workbench widgets and their Module Federation remotes under `apps/widgets/<domain>/<widget>`.
Each widget is an independently deployable Angular remote that exposes `./Widget` and `./Metadata`, and showcase loads it at runtime through its runtime manifest using shared singleton Angular and design system runtimes.
The nested domain folder matches the widget's `domain:<id>` tag; Nx names, container names, widget type IDs, ports and build artifact paths stay stable through path moves and maintainer transfers; see [ADR 0025](../../../docs/adr/0025-domain-nested-widget-layout-and-stable-identity.md).

Read `AGENTS.md`, `.github/instructions/angular-instructions.md`, and `.github/instructions/mobile-instructions.md` first; read `.github/instructions/nx-instructions.md` when touching Nx project configuration, `.github/instructions/dates-instructions.md` when touching date or time behavior, and `.github/instructions/test-ids-instructions.md` when adding or changing `data-test` attributes.
Read `docs/adr/0004-widget-remotes-and-shared-runtime.md` and `docs/adr/0005-widget-contract-messaging-and-host-commands.md` before changing shared runtime, widget contracts, or host-remote communication.
Read `docs/adr/0005-widget-contract-messaging-and-host-commands.md`, `docs/adr/0015-interop-library-and-message-catalog.md`, `apps/showcase/docs/app-channels.md`, `libs/interop/docs/channels-and-messaging.md`, and `libs/interop/docs/message-catalog.md` when changing widget messaging or app channel behavior.
Reusable design system primitives belong to `ds-manager`, shared widget components used by multiple widgets to `widget-kit-manager` and `libs/widget-kit/<domain>`, shared SCSS and styling rules to `styling-manager`, interop messaging, channels, and host commands to `interop-manager`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, and state ownership, persistence, and cross-remote state patterns to `state-management`.
Every path is relative to the project root.

## Index

Read only the files a step needs.

| File                                            | Read when                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `references/component-and-token-conventions.md` | Writing or reviewing widget component code, SCSS, or token/theme usage.       |
| `references/renaming-a-widget.md`               | Renaming an existing widget remote, its widget type, test IDs, or docs.       |
| `references/workbench-registration.md`          | Wiring a widget into the showcase workbench and remote manifest.              |
| `references/widget-specifics.md`                | Starting any widget task; check for existing per-widget notes before editing. |

## 1. Identify the widget

1. Check `references/widget-specifics.md` for notes about the target widget or feature.
2. If the widget already exists, work in `apps/widgets/<domain>/<name>` and keep its exposed default export, remote container name, widget type and build output path stable unless the task is an explicit rename; for renames, follow `references/renaming-a-widget.md`.
3. If it is new, choose a registered owning project in `configuration/projects/<project-id>.json`, create the remote in Step 2, then record notable behavior in `references/widget-specifics.md`.

## 2. Create the widget remote

Run the local Nx generator instead of hand-scaffolding:

```sh
npx nx g @workspace/widget-plugin:widget-library <name> --project <project-id>
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
npx nx run projects:check
npx nx run ports:check
```

- `--project` is required and must identify a registered project; the generator validates the project registry and the shared widget inventory, derives the domain, and creates the remote under `apps/widgets/<domain>/<name>`.
- Pass a kebab-case name such as `notes`; widget names never end with `-widget`, and a trailing `-widget` is stripped when provided.
- Do not reuse a widget name, Nx project name, container, widget type or port that already exists in the shared inventory; the generator rejects duplicates.
- The generator creates `apps/widgets/<domain>/<name>` as an Angular application built with Rspack through `@nx/angular-rspack` and `@nx/rspack/plugin` inferred targets, with `module-federation.config.ts`, `rspack.config.ts`, `src/main.ts`, `src/bootstrap.ts`, `src/widget.ts`, `src/index.html`, `src/styles.scss`, `src/remote/remote-shell.ts`, `src/app/<name>.{ts,html,scss}`, `src/app/models/`, `src/app/constants/`, and a persisted-state `src/app/state/<name>.store.ts` using `PersistedWidgetState<T>` and `WidgetStateService`, plus `README.md` and `docs/index.md`; `src/app/components/` stays reserved for child components.
- Generated remotes configure the `libs/design-system/styles/scss` Sass include path, include the shared base reset in `src/styles.scss`, and generate minimal component SCSS.
- It also writes `src/app/constants/<name>.metadata.ts`, exposes it as `./Metadata`, allocates the next free port in the widget range defined in `tools/ports/ports.json` from the validated inventory, and ensures `@nx/rspack/plugin` is registered in `nx.json`. Widget dev server ports stay container-internal behind the `local-widget-host` gateway, so the generator does not add them to devcontainer `forwardPorts`. CI needs no edit because `npx nx run-many -t lint` and `-t build` pick up new projects automatically.
- The generator never edits `apps/showcase/public/module-federation.manifest.json`, `apps/showcase/project.json` `implicitDependencies` or any other host file; run `npx nx run local-widget-host:sync-manifest` for the local development manifest and `npx nx run projects:sync-codeowners` for CODEOWNERS. The checked-in development manifest is generated from the inventory and is not the deployed catalogue.
- Generated `project.json` files use tags `scope:widgets`, `type:widget-remote`, one `project:<id>` and one `domain:<id>` backed by `configuration/projects/<project-id>.json`; validate with `npx nx run projects:check`. Remotes may depend on `type:widget-lib` libraries such as `@widget-kit/*` and `@widget-frame/widget-frame`, and on declared public `type:util` libraries across domains, but never on another `type:widget-remote` or on `type:app`.
- Use `--port <port>` to override the assigned remote port, `--icon <icon-name>` to change the standalone preview and menu icon, and `--type`, `--description`, `--category`, and `--tags` to set widget metadata.
- Shared Angular and design system singletons come from `tools/module-federation/shared.ts`; use that helper in new federation configs rather than hand-writing a shared map.
- Rspack federation overrides for emitting `remoteEntry.js`, module output, workspace resolution, chunk settings, disabling the dev-server client on remotes, the `createFederatedIndexConfig()` index transformer, and the `AG_GRID_LICENSE_KEY` build-time define live in `tools/module-federation/rspack.ts`.
- Every remote rspack config uses `index: createFederatedIndexConfig()` so the generated standalone index does not execute the duplicate `styles.js` classic script, which duplicates Module Federation runtime code and fails on `import.meta`.
- Keep the remote dev-server client disabled; otherwise the remote's dev client executes inside the host page and causes reload loops.
- Read `tools/widget-plugin/docs/widget-library.md` when changing the generator itself.
- Widget component styles use `@use "index" as ds;` and `@design-system/styles` helpers together with design-system primitives instead of duplicating global resets, surfaces, tones, typography, focus rings, and empty or status states; read `styling-manager` before changing widget styling.

Every widget keeps this structure under `src/`:

```text
main.ts
bootstrap.ts
widget.ts
index.html
styles.scss
remote/remote-shell.ts
app/<name>.{ts,html,scss}
app/components/<child>/<child>.{ts,html,scss}
- `app/state/<name>.store.ts          # component-provided store; generated widgets include persisted state
app/models/<thing>.model.ts
app/constants/<thing>.constants.ts
```

- `main.ts` imports `bootstrap.ts`; `bootstrap.ts` boots the standalone remote preview with `provideDesignSystem`.
- `widget.ts` default-exports the widget component and is the module exposed as `./Widget`.
- `src/app/constants/<name>.metadata.ts` default-exports the widget's `WidgetMetadata` and is exposed as `./Metadata`; keep widget-level catalog metadata here, not in showcase workspace tabs. Declare optional `publishes` and `subscribes` versioned interop wire values when the widget uses cross-widget messages.
- Generated widgets include a working persisted state slice in `src/app/models/<name>.model.ts`, `src/app/constants/<name>.constants.ts`, and `src/app/state/<name>.store.ts`; keep widget-owned state types, defaults, schema versions, parsers, and local state keys inside the widget.
- `module-federation.config.ts` is the typed Module Federation plugin config; `rspack.config.ts` builds it with `createConfig` from `@nx/angular-rspack` and `createFederationOverrides`.
- Generated dev server ports come from `devServer.port` in `rspack.config.ts`; `serve` depends on `showcase:serve` and `serve-static` serves the stable build output `dist/apps/widgets/<name>/browser` regardless of the nested source path.
- Keep the main widget component at `src/app/<name>.{ts,html,scss}` in the standard Angular app location; put each widget-local child component in its own folder under `src/app/components/<child>/` with `<child>.{ts,html,scss}` files so the widget stays composable.
- Keep widget-local Playwright tests in `apps/widgets/<domain>/<name>/tests/` with an app-local `apps/widgets/<domain>/<name>/playwright.config.ts` and an `e2e` target in `project.json`; target the standalone preview through the local widget gateway and start only the gateway and that widget dev server. Reserve root `tests/` for showcase-level E2E flows that involve the host, apps, workspaces, or multiple widgets.
- Keep widget-local state files directly in `src/app/state/`: name the widget store `<name>.store.ts` and companion binding services and pure helpers with descriptive prefixed names such as `<name>-grid-session.ts` or `<domain>-query.mapper.ts`; create a `state/<domain>/` subfolder only when the widget owns multiple independent state domains, and keep simple transient widget state in the component.
- Persist widget-owned state through `PersistedWidgetState<TState>` and the shared `WidgetStateService` with `widgetStateKey({ appId, workspaceId, widgetId, key })`; keep defaults, schema versions, parsers, migrations, and local keys inside the widget and never call `/api` endpoints directly.
- When a second widget needs the same child component, promote it through `widget-kit-manager` instead of copying it or importing another widget.
- Put domain interfaces, widget state interfaces, parsers, and type guards in `src/app/models/`, one file per concept.
- Put options, messages, default state, schema versions, persisted state keys, and key lists in `src/app/constants/`, one file per concern; host mock seed data for each widget remote lives in `libs/testing-utils/src/lib/mock-data/`.
- Keep each widget's state interfaces, defaults, schema versions, parsers, local keys, and catalog metadata values inside that widget remote so widget projects stay decoupled; never add widget-specific state types, defaults, parsers, values, or widget kind maps to `@shared-state/shared-state`, `@interop/interop`, or another widget.
- From the main component in `src/app/`, import models with `./models/...`, constants with `./constants/...`, and state with `./state/...`; from child components in `src/app/components/<child>/`, use `../../models/...`, `../../constants/...`, and `../../state/...`; from files in `src/app/state/`, use `../models/...` and `../constants/...`.
- Keep component files free of inline interfaces and large static data.
- Render every widget template with `app-widget-frame` from `@widget-frame/widget-frame` instead of `ds-card`, and pass the frame chrome fields from `host()`.

## 3. Implement the widget

Open `references/component-and-token-conventions.md` for the single `host` input contract, primitives, accessibility, and token/theme requirements.
Widgets declare the single `host` input and derive `appId`, `widgetId`, and `workspaceId` signals with `widgetHostIdentity(this.host)`; use `injectInterop()` and the `@interop/interop` message catalog for typed pub/sub instead of importing peer widgets or using DOM events.
Keep all date and time logic in `DateService` from `@date-service/date-service`; format templates with `dsDate` from `@design-system/pipes` or template-only Angular `DatePipe`, and never use native Date APIs or direct Luxon in widget code.
Keep styles token-driven so they respond to the host's design system service and CSS variables after federation loading.
Widgets render inside the compact stacked feed below `lg` as full-width cards, so do not assume a fixed desktop width or hide essential controls behind hover or horizontal overflow.
Touch-sized controls and form text come from the design system; keep widget toolbars, filters, grids, and action rows wrapped or scrollable at narrow widths, and verify the widget in the compact stacked layout.

### Widget grids

Read [ADR 0006](../../../docs/adr/0006-shared-widget-libraries-and-grid-toolkit.md) and `libs/widget-kit/grid/docs/index.md` before adding or changing a grid.

- Widgets own `<ag-grid-angular>` directly: declare column specs and grid options in the widget, render the grid in its template, and opt into shared capabilities from `@widget-kit/grid`. Do not wrap AG Grid in a shared grid component or directive.
- Register AG Grid modules per grid with `[modules]` and only the modules that grid uses; do not register a global module bundle or Enterprise modules by default. Register `EventApiModule` when using `GridStateController`, `LocaleModule` when binding `dsGridLocaleText`, and `PaginationPageNumbersModule` when using the `pageNumbers` panel.
- Use `resolveGridColumns()` with shared rule packs plus widget-local `columnRules` for column formatting, editors, validators, status badges, tooltips, and action cells. Use `applyGridColumnDefinitions()` and `applyGridColumnViewChanges()` for column definition and view edits, and flush `GridStateController` after programmatic changes.
- Use `GridEditController` and `GridInfiniteQueryController` for editing and server-paged grids; keep domain API calls in `libs/<domain>-service` and apply server filters and sorts to the full dataset before slicing.
- Key persisted grid state with `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid`, restore definitions with `restoreGridColumnSpecs()`, pass sanitized state to `[initialState]`, and pass the generic `WidgetStateService` to `GridStateController`. Removing the widget from a workspace prunes its snapshots through showcase's `WidgetStateStore`.
- Grid action cells publish through `injectInterop()` and the message catalog, and adapt `GridCellActionEvent` to `host().onAction` when a host notification is needed.
- Use `dsGridTheme` (or `createDsGridTheme()`), `refreshGridForDensity()` on density changes, and the themed pagination configuration aligned with `ds-paginator`; keep widget SCSS to grid host sizing with a definite height.
- Enable `enableGridDevValidations()` in development and keep AG Grid console errors and warnings out of tests.
- Widget remotes use `resource()` from `@angular/core` instead of `rxResource()` for async loading state; Module Federation does not share the internal Angular `rxjs-interop` chunks.
- Enterprise modules and the licence key stay opt-in per grid or widget; `AG_GRID_LICENSE_KEY` is defined at build time through `createFederationOverrides()` and never committed.

### Widget charts

Read [ADR 0021](../../../docs/adr/0021-highcharts-chart-toolkit.md), `docs/charts.md`, and `libs/widget-kit/chart/docs/index.md` before adding or changing a chart.

- Render charts with `<wk-chart>` from `@widget-kit/chart`; keep chart options in a pure builder and do not import Highcharts runtime modules directly in widget code.
- Provide a chart title or accessibility description, give the host a definite height, and keep widget SCSS to sizing and layout.
- Load chart data with `resource()` and `firstValueFrom(...)`; pass the loading signal to `[loading]` and keep error, retry, and empty states explicit.
- Persist the selected mode with `PersistedWidgetState<T>` and chart interaction state with `chartStateKey()` and `ChartStateController`; use one chart id per chart or mode and dispose controllers with the view.
- Format datetime axes through `createDsChartDateTimeLabelFormatter()` and `DateService`.
- Keep Highcharts credits enabled by default; change `WK_CHART_LICENSE_ACTIVE` or use `provideWkChartConfig()` only when a license is in place.
- Publish chart point actions through `injectInterop()` and the message catalog, and emit host notices through `host().onAction`.
- Use `widget-kit/chart` theme rules instead of widget-level chart colors; load the `chart-manager` skill for chart-specific work.

## 4. Register in the workbench

Open `references/workbench-registration.md` when adding or changing a widget's showcase entry.
Read `apps/showcase/docs/module-federation.md` when changing the remote manifest, shared runtime, or host federation config.
The workbench loads widgets remotely through `RemoteWidgetLoader` with `loadRemote`, models async state with `resource()`, and renders components through `NgComponentOutlet`; do not add static imports of widget components in showcase. Unavailable or failed remotes surface through the existing catalog and loading error states without blocking other placements.

## 5. Validate

1. Lint and build the widget remote and showcase; include `widget-kit-<domain>` when the widget uses a shared widget component:

    ```sh
    npx nx run-many -t lint -p widgets-<name>,showcase --skip-nx-cache
    npx nx run-many -t build -p widgets-<name>,showcase --skip-nx-cache
    ```

2. Run the local widget gateway, showcase, and selected widget dev servers in separate terminals:

    ```sh
    npx nx run local-widget-host:sync-manifest
    npx nx run local-widget-host:serve
    npx nx run showcase:local
    npx nx run local-widget-host:serve-widgets --widgets=<name>
    npx nx run local-widget-host:serve-widgets --projects=<project-id>
    ```

    Reload the showcase page after starting or stopping widget dev servers.
    Or run the host and one remote directly, for example:

    ```sh
    npx nx run-many -t serve -p showcase widgets-<name>
    ```

    Verify in the served showcase host at `http://localhost:4200` and in the standalone remote preview at `http://localhost:4300/widgets/<container>/` (use the container name from the manifest):
    - the widget renders with its host seed or persisted state through the Module Federation remote
    - persisted state restores after reload and widget remount
    - interactions and outputs work
    - layouts hold at `sm`, `md`, and `lg`
    - switching all token libraries and light/dark mode updates colors, typography, radii, and shadows inside remote widgets
    - keyboard focus and accessible names are intact
    - the widget works in the compact stacked feed at portrait and landscape mobile widths, has touch-sized controls, stays inside the viewport, and has no horizontal overflow
    - the remote build emits `dist/apps/widgets/<name>/browser/remoteEntry.js`
    - the standalone preview and host still work when selecting the widget by `--projects=<project-id>`

3. Run widget-local Playwright tests with `npx nx run widgets-<name>:e2e`, and for grid widgets verify that filtering, sorting, and pagination apply to the full server dataset, saved state is per widget placement, and removing a widget prunes its grid state through `npx playwright test tests/core-grid.spec.ts`.
   For chart widgets verify chart titles and SVG rendering, mode switching, point or legend interactions, persisted chart state, and empty Highcharts console diagnostics; treat Highcharts warnings and errors as failures.
4. Update docs via `doc-manager` and the widget README via `readme-manager` when behavior or showcase coverage changes.
   Run `npx nx run projects:sync-codeowners` and `npx nx run projects:check` after changing ownership tags, shared package records or widget metadata capabilities, `npx nx run local-widget-host:sync-manifest` and `npx nx run ports:check` after adding or moving a remote, and `npm run test:tools` after tooling or generator changes.
5. Confirm every widget has its own remote under `apps/widgets/<domain>/<name>` with `src/app/<name>.{ts,html,scss}`, `src/app/models/`, `src/app/constants/`, optional child components in `src/app/components/<child>/`, and remote entry files, and no widget files remain in `apps/showcase/src/app/features/workbench/widgets`.
6. Confirm the widget carries one `project:<id>` and one `domain:<id>` tag, its nested domain folder matches the domain tag, its project record exists in `configuration/projects/`, and `./Metadata` declares `publishes` and `subscribes` when it uses messaging; see `docs/domain-ownership.md`.

## 6. Report

- Widget remotes and files added, moved, or changed.
- Models and constants extracted.
- Shared runtime config, generated development manifest or workbench registrations updated.
- Validation performed and any visual or mobile checks not run.
