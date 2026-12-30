# Widget Remotes and Projects

This document describes the widget remote package layout, host contract, shared Module Federation runtime, key paths, ownership tags, and generation workflow for showcase widgets.
The showcase host reference lives in [showcase-project.md](../../showcase/docs/showcase-project.md), and the showable remotes inventory lives in [serving-widgets.md](./serving-widgets.md).

## widgets

Each showcase widget is an independently deployable Angular Module Federation remote under `apps/widgets/<domain>/<widget-group>/<widget-name>` with Nx project name `widgets-<widget-name>`, where the domain folder matches its `domain:<id>` tag, the group matches `configuration/domains/<domain>.json`, and the widget type ID remains stable through moves.
Each remote exposes `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<widget-name>.metadata.ts`, builds `remoteEntry.js` to the stable artifact path `dist/apps/widgets/<widget-name>/browser`, and keeps its main component at `src/app/<widget-name>.{ts,html,scss}`, child components under `src/app/components/`, models under `src/app/models/`, constants under `src/app/constants/`, and state services and helpers under `src/app/state/` for complex widgets.
The shared widget inventory requires grouped paths, validates registered capability groups and rejects duplicate Nx project, widget type, container or port entries.
Widgets use the single content `host` input typed as `WidgetHostInputs` from `@shared-state/shared-state` (`appId`, `widgetId`, `workspaceId`, `onAction`, and optional `dialog` context), render content inside `app-widget-content` from `@widget-frame/widget-frame`, persist widget-owned state through `PersistedWidgetState<T>` and `WidgetStateService`, and keep non-persisted host seed state in `SharedStateService` as a fallback. The host owns `app-widget-frame` across workspace, window, and preview variants.
Widgets can open another widget in a host-owned resizable dialog through `HostCommandType.WidgetDialogOpen`; the host resolves the target by `widgetType` and passes optional read-only context through `host().dialog.context`; see [widget-dialogs.md](../../showcase/docs/widget-dialogs.md).
Widgets own transient view state in signals and use `linkedSignal()` for state that resets when its source changes.
Each widget keeps its state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/` folders so widget projects stay decoupled.
Components needed identically by multiple widgets belong in `libs/widget-kit/<domain>` through the `widget-kit-manager` skill, never in another widget; see [shared-widget-components.md](../../../docs/shared-widget-components.md).
The standalone preview in `src/remote/remote-shell.ts` passes one `host` object with `appId`, `widgetId`, and `workspaceId` of `"preview"` plus frame defaults and a no-op `onAction`.
Remotes share singleton Angular, RxJS, `@interop/interop`, `@shared-state/shared-state`, `@widget-frame/widget-frame`, `@widget-kit/grid`, `@widget-kit/chart`, `@widget-kit/chat`, `@widget-kit/instrument`, `ag-grid-angular`, `ag-grid-community`, `highcharts` and its ESM module specifiers, `@date-service/date-service`, `@chat-service/chat-service`, `@order-service/order-service`, `@instrument-service/instrument-service`, `@research-service/research-service`, `@portfolio-service/portfolio-service`, `@user-directory-service/user-directory-service`, and design system runtimes through `tools/module-federation/shared.ts` and use `@module-federation/enhanced/rspack` via `tools/module-federation/rspack.ts`.
`createFederationOverrides()` also defines `process.env.AG_GRID_LICENSE_KEY` from the build environment so future Enterprise licence usage can read it without committing a key; see [grid.md](../../../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).
Builds and dev servers use Rspack 2 through `@nx/angular-rspack` `createConfig` and `@nx/rspack/plugin` inferred targets; the plugin is registered in `nx.json`.
Rspack configs use `createFederatedIndexConfig()` for `index`, which removes the generated `styles.js` classic script from the standalone index to avoid executing duplicate Module Federation runtime code and `import.meta` errors.
The `core-grid` widget demonstrates the shared AG Grid toolkit with two grid presentations and distinct per-grid module arrays; see [core-grid.md](../core/data-display/core-grid/docs/core-grid.md).
The `core-chart` widget demonstrates the shared Highcharts toolkit with order flow, quote volume, and order mix modes, design-system theming, persisted chart state, and interop point selection; see [core-chart.md](../core/data-display/core-chart/docs/core-chart.md).
The `core-filter` widget composes country, date, industry, company, and rating filters with design system select, autocomplete, chip, toggle, datepicker, and expansion panel components, binds host state through a component-provided store, and broadcasts a filter summary on the app channel through `injectInterop()`; see [core-filter.md](../core/data-discovery/core-filter/docs/core-filter.md).
The `core-chat` widget streams mock assistant replies through `@chat-service/chat-service`, composes `@widget-kit/chat`, and keeps conversation state in a component-provided store that implements `ChatTransport`; see [core-chat.md](../core/collaboration/core-chat/docs/core-chat.md).
The `core-doc-viewer` widget renders cited PDF documents and websites from `host().dialog.context` with safe URL validation, a viewport-filling frame, and open-in-new-tab fallback; see [core-doc-viewer.md](../core/data-display/core-doc-viewer/docs/core-doc-viewer.md).
The `security-search` widget searches mock securities through `@instrument-service/instrument-service` and publishes `research.instrument-selected.v1` with a fixture identifier payload; see [security-search.md](../investment-research/issuer-research/security-search/docs/security-search.md).
The `credit-ratings` widget uses `WkInstrumentPanel` from `@widget-kit/instrument` to follow that message and resolves credit ratings through `@research-service/research-service`; see [credit-ratings.md](../investment-research/issuer-research/credit-ratings/docs/credit-ratings.md).
The `portfolio-exposure` widget uses `WkInstrumentPanel` from `@widget-kit/instrument` to follow the same message and resolves portfolio exposure through `@portfolio-service/portfolio-service`; see [portfolio-exposure.md](../portfolio-management/portfolio-analysis/portfolio-exposure/docs/portfolio-exposure.md).
The `order-blotter` widget is the trading execution example that loads mock orders from `@order-service/order-service` and renders summary counts and a design-system table; see [order-blotter.md](../trading-execution/order-management/order-blotter/docs/order-blotter.md).
Widget remotes use `resource()` from `@angular/core` instead of `rxResource()` for async loading state because Module Federation does not share the internal Angular `rxjs-interop` chunks; host code may continue using `rxResource()`.

Key paths:

- `apps/widgets/<domain>/<widget-group>/<widget-name>/module-federation.config.ts` - typed remote container name, `./Widget` and `./Metadata` exposes, shared config, and `loaded-first` share strategy.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/rspack.config.ts` - `createConfig` options, production and development configurations, dev server port and headers, and shared federation overrides.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/main.ts`, `bootstrap.ts`, `widget.ts`, `remote/remote-shell.ts` - remote bootstrap, standalone preview, and exposed widget default export.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/<widget-name>.{ts,html,scss}` - main widget component split into `.ts`, `.html`, and `.scss` files.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/components/` - widget-local child components that keep the widget composable.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/models/` - widget domain interfaces, types, and guards.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/constants/` - widget options, messages, defaults, keys, and the widget-level `WidgetMetadata` file.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/state/` - widget-local state services and helpers for complex widgets.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/storybook/` - widget Storybook stories, mocks, and `storybook/tsconfig.json`; see [storybook.md](../../../docs/storybook.md).
- `tools/module-federation/shared.ts` - shared singleton Angular, RxJS, AG Grid, Highcharts, widget-frame, widget-kit, interop, shared-state, date and mock service, and design system runtime config.
- `tools/module-federation/rspack.ts` - Rspack Module Federation overrides for remotes, hosts, chunking, dev server client injection, the federated index transformer, and the `AG_GRID_LICENSE_KEY` build-time define.

Widget remotes use `scope:widgets`, `type:widget-remote`, and one `project:<id>` and `domain:<id>` ownership pair validated by `npx nx run projects:check`; shared widget libraries such as `libs/widget-frame` and `libs/widget-kit/<domain>` use `scope:widgets` and `type:widget-lib`.
The nine core remotes belong to `showcase-examples` under `core`; `security-search` and `credit-ratings` belong to `issuer-research` under `investment-research`; `portfolio-exposure` belongs to `portfolio-exposure` under `portfolio-management`; and `order-blotter` belongs to `order-execution` under `trading-execution`; see [domain-ownership.md](../../../configuration/docs/domain-ownership.md).
Neither tag permits dependencies on a `type:widget-remote` or `type:app` project; see [dependency boundaries](../../../docs/design-system-development.md#dependency-boundaries) for the canonical tag table.
Widget Rspack configs include `stylePreprocessorOptions.includePaths` for `libs/design-system/styles/scss`.

Create a widget remote with the local generator, which requires a registered owning project and domain widget group, writes a lifecycle record and stops editing host files:

```sh
npx nx g @workspace/widget-plugin:widget-library notes --project issuer-research --group issuer-research
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
```
