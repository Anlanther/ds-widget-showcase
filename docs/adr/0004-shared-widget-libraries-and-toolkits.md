# ADR 0004: Shared Widget Libraries, Grid, Chart, and Chat Toolkits

## Status

Accepted

## Scope

- `widget`
- `showcase`
- `design-system`
- `shared-state`
- `widget-frame`
- `widget-kit`
- `services`
- `local-backend`

## Context

Widget remotes cannot import showcase code, every widget must render the same shell in the host and standalone previews, and the design system must stay product-agnostic.
Multiple widgets need shared components, domain services, and toolkits for AG Grid, Highcharts, and chat without importing each other.
AG Grid is used directly as `ag-grid-angular` without an Enterprise dependency today, Highcharts is the charting engine with credits enabled while unlicensed, and chat needs generic primitives plus a provider-agnostic streaming transport.

## Decision

### Shared widget frame

- Add `@widget-frame/widget-frame` under `libs/widget-frame` exporting host-owned `app-widget-frame` workspace, window, and preview variants plus `app-widget-content`, `[widgetContentFooter]`, and `app-widget-preview-shell`.
- The frame is host-owned presentation chrome rather than a design system component or widget responsibility; widget remotes render content only and the host supplies title, badge, placement or window controls, loading/error states, and frame actions.
- Size the frame to fill the Gridster item or dialog window, let `app-widget-content` own widget content padding, scrolling, and optional footer content, and keep the host tile wrapper and toolbar out of `WorkspaceGrid`.
- Keep the `widget-drag-handle` class so Gridster drag handles keep working; workspace frame actions emit directly to the host instead of round-tripping through `WidgetAction`. Dialog frames expose move, maximize, and close actions to `ds-dialog` and the dialog host.
- Add `collapsible`/`collapsed` inputs and a `toggleCollapse` output to the frame, show a header toggle with `aria-expanded` and `aria-controls`, hide the toolbar, header slot, body, and footer while collapsed, and keep the body mounted so widget state survives collapse and expand.
- Add `hideHeader` and `transparentBackground` inputs to the frame; `hideHeader` omits the entire header and disables effective collapse so content is never hidden without a control, while `transparentBackground` removes surface, border, shadow, header backgrounds, and divider lines through a modifier class after the base rules.
- Model widget-type frame defaults as `WidgetMetadata.frame` with `WidgetFrameConfig` and `DEFAULT_WIDGET_FRAME_CONFIG` in `@shared-state/shared-state`, and allow per-placement overrides in workspace widget state and the widget editor.
- Discover `widget-frame` stories in the shared design-system Storybook globs and TypeScript includes, with stories covering workspace, window, and preview variants, loading and error states, headerless and transparent presentation, collapse behavior, long content, and a mobile viewport preset.
- Discover widget remote stories from their `storybook/` folders in the same catalog; see [ADR 0013](./0013-storybook-docs-and-widget-stories.md).

### Shared widget components in widget-kit

- Add shared widget component libraries under `libs/widget-kit/<domain>` as `@widget-kit/<domain>` buildable Angular libraries, not applications or remotes.
- Use this layer only for components with widget-domain or workbench-adjacent behavior shared by two or more widgets; keep generic product-agnostic UI in `@design-system/<domain>` and shell chrome in `@widget-frame/widget-frame`.
- Group one Nx library per cohesive family, mirror the `widget-frame` setup with ng-packagr, public `src/index.ts`, docs, README, and Sass include paths, and use `wk-` selectors and `Wk` class names.
- Promote components only when reuse is real, keep single-consumer components widget-local, and keep one configurable component with slots and inputs instead of near-duplicate forks.
- Put shared domain data and API access in `libs/<domain>-service` following the mock service pattern, and have `@widget-kit/<domain>` components inject domain services rather than calling `HttpClient`; shared components may own identical loading, error, and retry via `rxResource`, while presentational components use inputs and outputs.
- Register every new widget-kit and shared service library in `createSharedConfig()` and follow [ADR 0001](./0001-architecture-decisions-dependency-boundaries-and-dates.md) for tags and dependency direction.

### Stepper dialog wizard toolkit

- Add `@widget-kit/wizard` under `libs/widget-kit/wizard` exporting `WkStepperDialog` (`wk-stepper-dialog`), `WkStepperFlow`, the `wkStepContent` template directive, and `WkStepDefinition` types.
- Consumers are `grid-demo` and `chart-demo`, so the package satisfies the two-consumer shared-library rule while staying domain-agnostic and presenting no domain models or service calls.
- The wizard composes `ds-dialog`, `ds-stepper`, `ds-step`, and design-system layout primitives; it owns dialog chrome, validation-gated navigation, lazy step templates, and standard Cancel, Back, Next, and Submit footer actions.
- Keep the wizard presentational: it injects no domain service, calls no `HttpClient`, and uses no `rxResource`; consumers own loading, error, and retry state with `resource()` and `firstValueFrom()` through their domain services.
- In-widget modal workflows use `ds-dialog` through the wizard; host-owned widget dialogs remain `HostCommandType.WidgetDialogOpen` under [ADR 0012](./0012-widget-dialogs.md).
- The design system keeps generic primitives, including `DsStep.invalid` in `@design-system/navigation` for failed validation feedback; wizard orchestration stays out of `@design-system/navigation` and `@design-system/overlays` because those packages cannot depend on each other.

### Composable AG Grid toolkit

- Use `<ag-grid-angular>` directly in each widget and provide composable capabilities through `@widget-kit/grid` rather than a grid wrapper or directive.
- Each widget owns its grid element, options, data, and toolbar; the toolkit provides classes, functions, column rules, theme values, and shared cells.
- Pass a per-grid `[modules]` array, do not register a global bundle, and keep Enterprise modules and `AG_GRID_LICENSE_KEY` opt-in per grid and out of the repository.
- Declare serializable `GridColumnSpec` values and resolve them with `resolveGridColumns()`; apply built-in rules, shared rule packs, and per-grid rules in that order, persist edited definitions as spec fields, and merge persisted definitions over current base specs so callbacks survive.
- Use `GridEditController` for cell and column-scoped bulk edits with validation, optimistic display, atomic save, and revert on failure.
- Use `GridStateController` over the generic `WidgetStateService` from [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md): key by app, workspace, widget, and grid; persist only safe column and view state through `initialState`; debounce writes and flush before disposal; prune snapshots on widget removal.
- Support Community server-paged grids through `GridInfiniteQueryController` with the Infinite Row Model, `ds-paginator`, full-dataset backend filtering and sorting, a typed `GridFilter` contract that fails loudly on unsupported shapes, and a prepared adapter for the Enterprise Server-Side Row Model.
- Use `dsGridTheme` with the AG Grid Theming API and design-system CSS custom properties, align the AG Grid pagination panel with `ds-paginator`, and refresh row height on density changes.
- Provide shared cells and overlays, enable AG Grid dev validations in development, and fail E2E tests on AG Grid console errors or warnings.
- Widget remotes use `resource()` from `@angular/core` rather than `rxResource()` because Module Federation does not share the `rxjs-interop` chunks.

### Highcharts chart toolkit

- Add `@widget-kit/chart` with tags `scope:widgets` and `type:widget-lib`, register `@widget-kit/chart`, `highcharts`, `highcharts/esm/highcharts`, and the `accessibility` and `no-data-to-display` modules in `createSharedConfig()`.
- Import Highcharts v13 ESM directly instead of `highcharts-angular`, register only shared required modules, and keep other Highcharts Core modules opt-in per chart through the `WkChart` `[modules]` input backed by lazy imports inside the toolkit.
- Expose `wk-chart` with `options: WkChartOptions`, optional `modules`, optional `loading`, and a `chartInstance` output; defer creation while loading or opt-in modules load so persisted state restores after data exists; surface module load failures; update on option or theme changes; reflow with `ResizeObserver`; destroy on destroy.
- Build the palette and sequential color axis from semantic tokens for light and dark schemes, provide `createDsChartTheme()`, `createDsChartColorAxis()`, and `resolveChartOptions()` (scalars override, objects merge, series and colour arrays replace, responsive rules concatenate), cover cartesian, pie, scatter, bubble, gauge, and heatmap defaults, and disable animations with reduced motion.
- Keep Highcharts credits enabled by default with `WK_CHART_LICENSE_ACTIVE = false` as the single license switch, allow `provideWkChartConfig({ credits: false })` when licensed, and only register Highcharts Core modules marked for the `highcharts` product while no license is held so Stock, Maps, and Gantt modules stay excluded.
- Require `createDsChartDateTimeLabelFormatter()` backed by `DateService` for datetime axes, and persist series, pie point, and x-axis zoom state per placement through `ChartStateController` and the generic widget state store.
- Use `chart-manager` and `.github/instructions/charts-instructions.md` for chart work; leave the external `ag-dev` skill scoped to AG Grid and AG Charts.

### Chat toolkit and streaming transport

- Add chat primitives `ds-message-bubble` and `ds-typing-indicator` to `@design-system/ui`, `ds-composer` as a `ControlValueAccessor` to `@design-system/forms`, reuse existing chips, avatars, banners, dividers, expansion panels, nav lists, and icon buttons, and add only generic chat icons to `@design-system/icons`.
- Keep message bubbles limited to structural role, alignment, status, and projection slots; never put provider request or stream types in the design system, and do not add a chat design system package or chat-specific tokens.
- Add `@widget-kit/chat` for chat composition: `wk-message-list`, `wk-source-list`, `wk-message-actions`, `wk-markdown`, `wk-conversation-list`, `wk-attachment-list`, `wk-date-divider`, and `wk-scroll-to-bottom`.
- Define `ChatTransport`, `WK_CHAT_TRANSPORT`, and `provideWkChatTransport(type)` in `@widget-kit/chat`, with request, stream, attachment, source, and tool-call types in `@chat-service/chat-service`.
- Implement `wk-markdown` with `marked`, `DOMPurify`, and a lazily loaded `highlight.js` common bundle, scoped SCSS, accessible live-region roles, visible non-hover-only actions, and touch helpers.
- Add `@chat-service/chat-service` with a `ChatService` exposing a cold `streamReply(request): Observable<ChatStreamEvent>` with deterministic keyword fixtures, optional `HttpClient` for a future real endpoint, and a documented streaming timing exception (400 to 800 ms think delay, 20 to 90 ms deltas, 1 to 3 s total).
- Register `@chat-service/chat-service` and `@widget-kit/chat` in `createSharedConfig()`.

## Alternatives considered

- **Put the frame or shared widget components in the design system or shared-state** - rejected because those packages stay product-agnostic or contract-only.
- **Hide the frame header or transparent styling per widget template instead of through frame inputs** - rejected because presentation would drift between widgets and the host could not offer per-placement overrides or metadata defaults.
- **Keep a minimal collapsed header when `hideHeader` is true** - rejected because a headerless placement should have no residual chrome and collapse must not hide content without an expand control.
- **Duplicate frames or components per widget, or import a component from another remote** - rejected because they drift and couple deployment.
- **Expose shared components through a dedicated remote** - rejected because rendering would depend on another remote being deployed.
- **Wrap AG Grid or create a general grid directive with one global module bundle** - rejected because widgets would lose direct AG Grid control and ship unused or Enterprise modules.
- **Apply server filters and sorting to the loaded page only** - rejected because results would ignore rows outside the page.
- **Put backend calls or licence keys in the grid toolkit or source** - rejected because domain services own API calls and licence keys are secrets.
- **Use `rxResource()` in remotes, chart libraries, or provider SDKs in the design system** - rejected because Module Federation does not share the internal chunks and the design system must stay product-agnostic.
- **Use Highcharts through `highcharts-angular`, disable credits, or create a helpers-only chart API** - rejected because the toolkit owns lifecycle, theme, state, and licence control, and no Highcharts licence is held.
- **Put chat action bars in `@design-system/ui` or add a chat package** - rejected because `ui` cannot depend on overlays, chat behaviour is composite, and generic primitives fit existing packages.
- **Put the stepper dialog shell in `@design-system/navigation` or `@design-system/overlays`** - rejected because dependency direction forbids cross-package composition between navigation and overlays and the wizard is workbench-adjacent behavior.
- **Let the wizard own service loading and retry** - rejected because domain services own data and widget remotes must avoid `rxResource`.
- **Use host widget dialogs for in-widget form workflows** - rejected because these are widget-owned modal forms rather than peer widget presentations.
- **Own markdown parsing in the design system or add `--ds-chat-*` tokens** - rejected because parsing is a renderer concern and existing semantic tokens cover chat surfaces.

## Consequences

- Widgets share one consistent shell, one header and footer slot mechanism, and shared component libraries consumed through the shared runtime, with no remote-to-remote imports.
- Grids keep full AG Grid autonomy while reusing column rules, editing, state, theming, cells, and server-query helpers, and pay only for registered modules.
- Charts share one token-driven theme, option rules, licensing switch, date handling, and persisted state.
- Chat primitives stay reusable while chat behaviour, markdown, and stream types stay isolated behind `ChatTransport`.
- New `@widget-kit/*` packages require aliases, runtime registration, boundary tags, docs, and README, and shared components that need per-widget isolation must scope state deliberately.
- Stepper dialogs share one dialog shell, validation-gating flow, lazy step template, and footer action contract across widgets while each consumer keeps its own forms, validation schema, and service calls.

## References

- [widget-frame.md](../../libs/widget-frame/docs/widget-frame.md)
- [shared-widget-components.md](../shared-widget-components.md)
- [charts.md](../charts.md)
- [grid toolkit docs](../../libs/widget-kit/grid/docs/index.md)
- [chart toolkit docs](../../libs/widget-kit/chart/docs/index.md)
- [chat widget kit](../../libs/widget-kit/chat/docs/chat.md)
- [chat service](../../libs/chat-service/docs/chat-service.md)
- [wizard toolkit docs](../../libs/widget-kit/wizard/docs/index.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- [chart-manager skill](../../.agents/skills/chart-manager/SKILL.md)
- [charts-instructions.md](../../.github/instructions/charts-instructions.md)
- `tools/module-federation/shared.ts`
