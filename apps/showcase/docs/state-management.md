# State Management

Showcase implements the state-management skill across the host, route-scoped feature stores, and Module Federation widget remotes.
This document covers the widget contract, remote loading state, and pointers to the focused state documents; general state rules, implementation patterns, and validation steps live in the `state-management` skill and its `state-patterns.md` reference.

- [state-ownership.md](./state-ownership.md) maps each state owner to its files and placement rules.
- [state-ownership-shared.md](./state-ownership-shared.md) covers shared library, widget remote, and cross-remote state owners.
- [state-persistence.md](./state-persistence.md) covers state lifetime, backend data flow, and persistence.
- [state-debugging.md](./state-debugging.md) covers the Angular DevTools workflow, the `__showcase` console bridge, and backend state inspection.

## Widget contract

The shared contract shape and generic `WidgetStateSeed<TState>` and `WidgetStateSnapshot` contracts are owned by `@shared-state/shared-state`; see [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md), [widget-state.md](../../../libs/shared-state/docs/widget-state.md), and [widget-state-persistence.md](../../../libs/shared-state/docs/widget-state-persistence.md).
Widget messaging, app channels, and host commands are owned by `@interop/interop`; see [channels-and-messaging.md](../../../libs/interop/docs/channels-and-messaging.md), [message-catalog.md](../../../libs/interop/docs/message-catalog.md), and [host-commands.md](../../../libs/interop/docs/host-commands.md).
Showcase-specific wiring:

- `HostCommandService` is the generic host command transport; `ShowcaseHostBridge` registers the host handler and connects shell navigation, the navigation lock, and notifications to any widget.
- [remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) renders the host-owned frame around remote content and passes the content `host` contract with `appId` from `appIdForTabId(tab.id)`, `widgetId` from `metadata.uuid`, `workspaceId`, and the `onAction` callback, plus `dialog` context only when a host dialog renders the widget; frame chrome and frame actions remain host-owned.
- Frame `hideHeader` and `transparentBackground` resolve from the placement override, then the widget metadata `frame` default, then `DEFAULT_WIDGET_FRAME_CONFIG`.
- [widget-dialog.store.ts](../src/app/features/workbench/state/widget-dialog/widget-dialog.store.ts) owns route-scoped widget dialog instances, validates `widget.openDialog` payloads, resolves targets by `widgetType`, checks active workspace access, remembers resized dimensions for the shell session, and clears `SharedStateService` and `WidgetStateStore` slices when dialog cards destroy.
- Dialog context is read-only and optional through `host().dialog?.context`; widgets keep their normal standalone behavior when it is absent, and synthetic `dialog:<uuid>` identities are never reused for workspace placements.
- The host passes instance `metadata.name` and `metadata.description` as `title` and `subtitle`, and widget type metadata comes from each remote's `./Metadata` expose through [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts).
- The shell does not seed widget state at startup; app tabs derive from catalog cards, and widget defaults come from each widget remote. `SharedStateService` still carries non-persisted host seed state when a host supplies seeds, and `createMockWidgetStates()` remains available as a testing-utils fixture helper.
- Fixtures, when added, stay in [testing-utils mock-data](../../../libs/testing-utils/src/lib/mock-data/) as opaque `WidgetStateSeed` payloads, and each widget owns its state interfaces, defaults, parsers, and type guards under its own `src/app/models/` and `src/app/constants/`.
- Widgets read persisted state with `PersistedWidgetState<TState>` using keys from `widgetStateKey({ appId, workspaceId, widgetId, key })` and `widgetHostIdentity(this.host)`; the helper resolves valid saved state first, then the widget fallback, which may include `SharedStateService` seed state.
- Grid widgets key snapshots with `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid`, read sanitized initial state through `WidgetStateService.stateFor()`, and pass `initialState` to AG Grid; showcase itself never touches AG Grid types, so the host contract stays generic.
- `receive-message` persists its selected subscriptions and received message history, `core-filter` persists active filters, `core-grid` persists grid view state and column definitions, and `core-chart` persists its selected chart mode and per-mode chart visibility and zoom through the generic widget state store.
- The pilot `security-search`, `credit-ratings`, and `portfolio-exposure` widgets keep transient selection and resolved view state inside their component instances so a newly mounted subscriber shows its explicit no-selection state until the next channel event.

## Remote loading state

Remote component loading and catalog discovery use `resource()` with retry and failure handling; see [module-federation.md](./module-federation.md) under Workbench loading.
Widget remotes use `resource()` instead of `rxResource()` because Module Federation does not share the internal Angular `rxjs-interop` chunks; host code may use `rxResource()`.

## Related documents

- [state-ownership.md](./state-ownership.md)
- [state-ownership-shared.md](./state-ownership-shared.md)
- [state-persistence.md](./state-persistence.md)
- [state-debugging.md](./state-debugging.md)
- [workspace-widgets.md](./workspace-widgets.md)
- [module-federation.md](./module-federation.md)
- [module-federation-build.md](./module-federation-build.md)
