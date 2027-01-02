# Shared Libraries

Part of the [Workspace Projects](../workspace-projects.md) reference.

## interop

`interop` is the typed interop library in `libs/interop`, packaged as `@interop/interop`.
It owns all cross-widget messaging and widget-to-host command contracts and runtime: app channel selections, workspace-scoped private channel key resolution, message type enums and per-type payload interfaces, the exhaustive message catalog, `InteropService`, `injectInterop`, `HostCommandService` including widget dialog opening, and channel wire-format helpers.
Showcase host adapters, route-scoped channel persistence, the channel selector, `ShowcaseHostBridge`, navigation lock, and notifications remain in `apps/showcase`.
Runtime services from this package are shared as singletons through `tools/module-federation/shared.ts`.

Key paths:

- `libs/interop/src/lib/channels/channel.model.ts` and `channel-wire.ts` - `AppChannelSelection`, `SHARED_CHANNEL_COLORS`, workspace-scoped private key resolution, labels, guards, and map parsing and serialization.
- `libs/interop/src/lib/messages/message-type.ts`, `message-payloads.ts`, `message-catalog.ts`, and `message.model.ts` - `InteropMessageType` enum, per-type payload interfaces, `INTEROP_MESSAGE_CATALOG`, `InteropMessage`, `InteropMessageEnvelope`, guards, and `createInteropMessage()`.
- `libs/interop/src/lib/runtime/interop.service.ts` and `interop-client.ts` - `InteropService` routing registry with `channelKeyFor()` workspace resolution and `injectInterop()` client with `subscribeMany()` and `subscribeAll()`.
- `libs/interop/src/lib/host-command/host-command.model.ts` and `host-command.service.ts` - `HostCommandType` enum including `WidgetDialogOpen`, `HostWidgetDialogOpenPayload`, payload interfaces, command union, and `HostCommandService` connection lifecycle and results.
- `libs/interop/src/index.ts` - public API entry point.
- `libs/interop/docs/index.md` - package documentation index for channels and messaging, the message catalog, and host commands.
- `libs/interop/scripts/check-message-docs.mjs` and the `interop:check-docs` target - verifies every message and host command type is documented.
- `tsconfig.base.json` - defines the `@interop/interop` path alias to `libs/interop/src/index.ts`.

The library builds with the `@nx/angular:package` executor and writes output to `dist/libs/interop`.

## shared-state

`shared-state` is the shared contract and cross-remote state library in `libs/shared-state`, packaged as `@shared-state/shared-state`.
It owns the widget host input contract, widget instance identity, widget actions, widget-level catalog metadata contract, generic persisted widget state contracts and services, non-persisted host seed state, and the state conventions shared by the showcase host and widget remotes.
Runtime state services added here are shared as singletons through `tools/module-federation/shared.ts`.

Key paths:

- `libs/shared-state/src/lib/widget-contract.ts` - `WidgetInstanceInputs`, `WidgetDialogInputs`, `WidgetAction`, `WidgetActionHandler`, and content-only `WidgetHostInputs` including optional `dialog` context.
- `libs/shared-state/src/lib/widget-host-identity.ts` - `widgetHostIdentity()` helper deriving `appId`, `workspaceId`, and `widgetId` signals from the host input for shared state and interop.
- `libs/shared-state/src/lib/widget-metadata.ts` - `WidgetMetadata` contract including `features`, `WIDGET_HOST_CONTRACT_VERSION` (`2.2.0`), and `isWidgetMetadata` validation guard.
- `libs/shared-state/src/lib/shared-state.service.ts` - `SharedStateService` shared singleton store for non-persisted host-supplied widget seed state.
- `libs/shared-state/src/lib/widget-state.ts` - `WidgetStateSeed<TState>` host seed contract; widget state interfaces and defaults live with each widget remote.
- `libs/shared-state/src/lib/widget-state.model.ts`, `widget-state.service.ts`, and `persisted-widget-state.ts` - generic persisted widget state keys, `WidgetStateSnapshot`, `WidgetStateService`, and `PersistedWidgetState<T>`.
- `libs/shared-state/src/index.ts` - public API entry point.
- `libs/shared-state/docs/index.md` - package documentation index for widget contracts, seed state, persisted state, and metadata.
- `tsconfig.base.json` - defines the `@shared-state/shared-state` path alias to `libs/shared-state/src/index.ts`.

The library builds with the `@nx/angular:package` executor and writes output to `dist/libs/shared-state`.

## widget-frame

`widget-frame` is the shared widget shell component library in `libs/widget-frame`, packaged as `@widget-frame/widget-frame`.
It owns the host-rendered `app-widget-frame` workspace, window, and preview variants, `app-widget-content` layout with optional footer content, `app-widget-preview-shell`, and loading and error states. Widget remotes render content only.
It is a shared widget library rather than a design system component; see [ADR 0004](../adr/0004-shared-widget-libraries-and-toolkits.md).
Shared widget content that is not shell chrome belongs in `libs/widget-kit/<domain>` packages; see [shared-widget-components.md](../shared-widget-components.md) and [ADR 0004](../adr/0004-shared-widget-libraries-and-toolkits.md).

Key paths:

- `libs/widget-frame/src/lib/widget-frame/widget-frame.ts`, `widget-frame.html`, and `widget-frame.scss` - frame component, toolbar, heading, widget header slot, and stretchable content layout.
- `libs/widget-frame/src/lib/widget-frame/widget-header-slot.ts` - shared placement-keyed widget header template registry and header strip wiring.
- `libs/widget-frame/src/index.ts` - public API entry point for `WidgetFrame`, `WidgetContent`, `WidgetContentHeader`, `WidgetContentFooter`, `WidgetHeaderSlotService`, `WidgetHeaderSlotKey`, `widgetHeaderSlotKey`, and `WidgetPreviewShell`.
- `libs/widget-frame/docs/widget-frame.md` - component API, layout, host integration, and styling docs.
- `tsconfig.base.json` - defines the `@widget-frame/widget-frame` path alias to `libs/widget-frame/src/index.ts`.
- `tools/module-federation/shared.ts` - shares `@widget-frame/widget-frame` across the host and widget remotes.

The library builds with the `@nx/angular:package` executor and writes output to `dist/libs/widget-frame`.

## widget-kit-grid

`widget-kit-grid` is the composable AG Grid toolkit library in `libs/widget-kit/grid`, packaged as `@widget-kit/grid`.
It provides serializable column specs and shared rule packs, state and editing controllers, server query translation and Infinite Row Model wiring, shared cell renderers and overlays, design-system theming with a `ds-paginator`-aligned pagination theme part, and `resource()` guidance for widget remotes.
It is a composable toolkit rather than a grid wrapper or directive: widgets keep direct ownership of `<ag-grid-angular>` and register only the AG Grid modules each grid needs.
The library is registered in `createSharedConfig()` as a singleton and peers on `@angular/core`, `@design-system/ui`, `@shared-state/shared-state`, `ag-grid-angular`, `ag-grid-community`, and RxJS, with `@date-service/date-service` as a runtime dependency.
AG Grid Enterprise is not installed; Enterprise adoption, licence key placement through `AG_GRID_LICENSE_KEY`, and the prepared Server-Side Row Model datasource are documented in [grid.md](../../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).

Key paths:

- `libs/widget-kit/grid/src/lib/columns/` - column specs, built-in rules, validation, resolution, and column definition/view helpers.
- `libs/widget-kit/grid/src/lib/state/` - grid state keys, persisted payload helpers, and `GridStateController` over generic widget state.
- `libs/widget-kit/grid/src/lib/editing/` - `GridEditController` for cell and column-scoped bulk edits with validation, atomic save, error handling, and revert.
- `libs/widget-kit/grid/src/lib/data/` - query models, AG Grid filter translation, `GridInfiniteQueryController`, and the prepared Enterprise Server-Side Row Model datasource.
- `libs/widget-kit/grid/src/lib/cells/` - shared status, boolean, action, tooltip, and overlay components.
- `libs/widget-kit/grid/src/lib/theming/` - `dsGridTheme`, `createPart` pagination theme part, pagination config, and locale labels.
- `libs/widget-kit/grid/src/lib/dev/` - development diagnostics helper that enables AG Grid validations once per widget entry in dev builds.
- `libs/widget-kit/grid/docs/` - grid, column, state, editing, data, cell, and theming documents.
- `tsconfig.base.json` - defines the `@widget-kit/grid` path alias to `libs/widget-kit/grid/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/grid`.

## widget-kit-chart

`widget-kit-chart` is the shared Highcharts toolkit library in `libs/widget-kit/chart`, packaged as `@widget-kit/chart`.
It provides the `WkChart` component, design-system chart palette and theme rules, common option resolution, DateService datetime axis formatting, credits and licensing configuration, and persisted chart state keys and controller.
The library is registered in `createSharedConfig()` alongside `highcharts` and its ESM module specifiers as singletons and depends on `@design-system/ui`, `@design-system/tokens`, `@shared-state/shared-state`, `highcharts`, and `@date-service/date-service`.
See [charts.md](../charts.md) and [ADR 0004](../adr/0004-shared-widget-libraries-and-toolkits.md).

Key paths:

- `libs/widget-kit/chart/src/lib/chart/` - `WkChart`, chart module registration, and component SCSS.
- `libs/widget-kit/chart/src/lib/theme/` - chart palette, theme rules, and exported chart types.
- `libs/widget-kit/chart/src/lib/options/` - `resolveChartOptions()` common rule merging.
- `libs/widget-kit/chart/src/lib/format/` - `createDsChartDateTimeLabelFormatter()`.
- `libs/widget-kit/chart/src/lib/config/` - credits configuration and `WK_CHART_LICENSE_ACTIVE`.
- `libs/widget-kit/chart/src/lib/state/` - chart state keys, payload helpers, and `ChartStateController`.
- `libs/widget-kit/chart/docs/` - chart, theming, and state documents.
- `tsconfig.base.json` - defines the `@widget-kit/chart` path alias to `libs/widget-kit/chart/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/chart`.

## widget-kit-chat

`widget-kit-chat` is the shared chat component library in `libs/widget-kit/chat`, packaged as `@widget-kit/chat`.
It provides the `ChatTransport` contract, chat display models, message list with log semantics and scroll anchoring, citation source list with rich previews, message actions, sanitized markdown rendering with lazy syntax highlighting, conversation and attachment lists, date dividers, and the scroll-to-bottom pill.
The design system owns generic chat primitives (`ds-message-bubble`, `ds-typing-indicator`, `ds-composer`), while chat behaviour and markdown live here.
The library is registered in `createSharedConfig()` and depends on the design system component packages, `@chat-service/chat-service`, and `@date-service/date-service`.
Markdown rendering uses `marked`, `DOMPurify`, and the lazily loaded `highlight.js` common bundle, declared as peer dependencies.
See [chat.md](../../libs/widget-kit/chat/docs/chat.md).

Key paths:

- `libs/widget-kit/chat/src/lib/chat-transport.ts` - `ChatTransport`, `WK_CHAT_TRANSPORT`, and `provideWkChatTransport`.
- `libs/widget-kit/chat/src/lib/chat-models.ts` - `WkChatMessage`, `WkConversationSummary`, `WkMessageFeedback`, and event types.
- `libs/widget-kit/chat/src/lib/message-list/`, `source-list/`, and `message-actions/` - thread rendering, citation source chips and previews, scrolling, actions, and announcements.
- `libs/widget-kit/chat/src/lib/markdown/` - `WkMarkdownService`, `WkCodeHighlighter`, `wk-markdown`, helpers, and SCSS.
- `libs/widget-kit/chat/src/lib/conversation-list/`, `attachment-list/`, `date-divider/`, and `scroll-to-bottom/` - shared chat composites.
- `libs/widget-kit/chat/docs/` - chat docs index and component conventions.
- `tsconfig.base.json` - defines the `@widget-kit/chat` path alias to `libs/widget-kit/chat/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/chat`.

## widget-kit-saved-views

`widget-kit-saved-views` is the shared saved-view library in `libs/widget-kit/saved-views`, packaged as `@widget-kit/saved-views`.
It provides the `WkSavedViews` selector, compact action buttons, create/delete/dirty-switch dialogs, copy and limit inputs, test ID prefixing, and pure saved-view normalization, validation, and default-name helpers.
The library is registered in `createSharedConfig()` and depends on the design system component packages.
See [saved-views.md](../../libs/widget-kit/saved-views/docs/saved-views.md).

Key paths:

- `libs/widget-kit/saved-views/src/lib/saved-views/wk-saved-views.{ts,html,scss}` - shared saved-view component.
- `libs/widget-kit/saved-views/src/lib/saved-views/saved-views.models.ts` - saved-view models, copy and limit defaults, and validation helpers.
- `libs/widget-kit/saved-views/docs/` - saved views docs index and component conventions.
- `tsconfig.base.json` - defines the `@widget-kit/saved-views` path alias to `libs/widget-kit/saved-views/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/saved-views`.

## widget-kit-wizard

`widget-kit-wizard` is the shared stepper dialog library in `libs/widget-kit/wizard`, packaged as `@widget-kit/wizard`.
It provides the `WkStepperDialog` shell around `ds-dialog` and `ds-stepper`, the `WkStepperFlow` navigation and validation controller, and the `wkStepContent` step template directive.
It is registered in `createSharedConfig()` and consumed by `grid-demo` and `chart-demo`; it is domain-agnostic and never owns service loading or `rxResource`.
See [wizard docs](../../libs/widget-kit/wizard/docs/wizard.md) and [ADR 0004](../adr/0004-shared-widget-libraries-and-toolkits.md).

Key paths:

- `libs/widget-kit/wizard/src/lib/stepper-flow/` - `WkStepperFlow` and step definition types.
- `libs/widget-kit/wizard/src/lib/stepper-dialog/` - `WkStepperDialog`, `WkStepContent`, and stories.
- `libs/widget-kit/wizard/docs/` - wizard docs index and usage rules.
- `tsconfig.base.json` - defines the `@widget-kit/wizard` path alias to `libs/widget-kit/wizard/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/wizard`.

## testing-utils

`testing-utils` is the generic mock widget state helper library in `libs/testing-utils`, packaged as `@testing-utils/testing-utils`.
It owns opaque mock widget seed helpers and the host mock-seeding helper used by showcase; fixtures are non-persisted fallback seeds used only when no valid persisted widget state exists, and the fixture map seeds the core-filter fixture.

Key paths:

- `libs/testing-utils/src/lib/mock-data/widget-state.mock.ts` - `resolveWidgetMockState`, `createMockWidgetStates`, workspace source types, and the `WIDGET_MOCK_STATES` fixture map.
- `libs/testing-utils/src/lib/mock-data/core-filter.mock.ts` - core-filter fixture presets referenced by the `WIDGET_MOCK_STATES` map.
- `libs/testing-utils/src/index.ts` - public API entry point.
- `libs/testing-utils/docs/testing-utils.md` - mock state helper behavior and showcase seeding.
- `tsconfig.base.json` - defines the `@testing-utils/testing-utils` path alias to `libs/testing-utils/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/testing-utils`.
