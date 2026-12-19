# ADR 0024: Widget Pub/Sub Channels with Typed Messages

## Status

Accepted

## Date

2026-12-19

## Scope

- `widget`
- `showcase`
- `shared-state`
- `local-backend`

## Context

Widgets placed in the same app (workbench) needed to communicate without importing each other or mutating host state directly.
Each app also needed an isolated default channel so widgets in different apps do not communicate accidentally.
An app must be able to switch from its private channel to one of five predetermined shared colour channels so widgets in separate apps on the same colour channel can exchange messages.
The same widget type can be placed multiple times in one workspace and in different workspaces of an app, so widget identity must stay per instance.
Widgets also needed to choose which message types they subscribe to and broadcast messages of different types.
[ADR 0009](./0009-use-typed-widget-contract-and-shared-state.md) rejected untyped event buses, so the channel contract needed to remain typed and discoverable.
The user decided to persist channel selections in the local backend, restrict switching to `workspace-admin`, keep open workbenches mounted so cross-app delivery is live, and replace all existing widgets with `send-message`, `receive-message`, and `message-logger`.

## Decision

Add `WidgetChannelService` and `injectWidgetChannel` to `@shared-state/shared-state` so host and remote widgets share one in-memory pub/sub bus through the existing shared singleton package.
Model the channel selection as `{ kind: "private" } | { kind: "shared", color }`.
Resolve every private selection to `private:<appId>`, so two apps on private channels never share a channel key.
Resolve shared colour selections to `shared:<color>` for the five colours `red`, `amber`, `green`, `blue`, and `violet`.
Treat the app as the workbench tab and use the existing `appIdForTabId()` identity as the stable app ID across seeded tabs, catalog app tabs, and created app tabs.
Add `appId` to `WidgetHostInputs` and pass it through `WorkspacePage`, `WorkspaceGrid`, and `RemoteWidget` so every widget instance knows its app identity without changing `WidgetInstanceInputs` keys used by `SharedStateService`.
Keep a typed message catalog and envelope in `libs/shared-state`, with a message type map, payload map, sender identity `{ appId, workspaceId, widgetId }`, and timestamp.
Include the initial `message.info`, `message.warning`, and `message.alert` message types for the messaging widgets.
Route messages at publish time by resolving the sender and each subscriber from their app ID and current selection, so switching an app channel reroutes existing subscriptions without resubscribing.
Exclude a widget instance from receiving its own messages by default, while still delivering to other instances of the same widget type in the same or different workspaces.
Isolate subscriber errors so one failing handler does not stop delivery to other subscribers.
Clean up subscriptions with `DestroyRef` when a widget component is destroyed.
Add the `switchAppChannel` capability to workspace capabilities, grant it only to `workspace-admin`, and expose it through `AccessService` and the session validation contract.
Persist per-user app channel selections through `GET` and `PUT /api/me/app-channels` in `tools/local-backend`, validate every selection in the backend, and reject writes without `switchAppChannel` with `403`.
Add a route-scoped `AppChannelStore` and `AppChannelPersistence` in showcase, sync selections into `WidgetChannelService`, and reset runtime selections on logout and route teardown.
Add an app channel selector to the workspace sidebar that shows the current selection, labels the private option as app-local, and allows switching only when `canSwitchAppChannel` is true.
Delete the previous widget remotes and add `send-message`, `receive-message`, and `message-logger` as the new widget set with messaging behavior, metadata, workspace seeds, and mock access rules aligned to them.

## Alternatives considered

- **Use a global `"private"` channel** - rejected because every app would communicate by default; private channels must always resolve to `private:<appId>`.
- **Use an untyped event bus, DOM events, or `CustomEvent`** - rejected because ADR 0009 already rejected untyped buses and they lose message payload safety and discoverability.
- **Let widgets import each other's services or state** - rejected because remotes must remain independently deployable and must not depend on other widget projects.
- **Put channel routing only in the host application** - rejected because remote widgets could not publish or subscribe through the shared runtime without importing host code.
- **Keep channel selection session-only** - rejected by the user decision to persist it in the local backend with the rest of per-user state from ADR 0020.
- **Let any signed-in user switch channels** - rejected by the user decision to restrict switching to `workspace-admin`.
- **Add retained messages instead of keeping workbenches mounted** - considered for cross-tab delivery but not chosen; the user chose keep-alive mounting recorded in ADR 0025.
- **Keep the old widget catalog and add messaging widgets alongside it** - rejected by the user decision to delete all existing widgets and replace them with the messaging set.

## Consequences

- Widgets communicate through a typed shared bus without importing host or peer widget code.
- Private channels are isolated per app, while apps on the same colour channel can exchange messages.
- Existing widgets must declare the new `appId` input alongside `widgetId` and `workspaceId`.
- The shared-state package owns the typed message catalog, so adding cross-widget message types updates the shared contract package.
- Channel switching is role-gated in both the UI and backend, and selections survive reloads for the signed-in user.
- The workbench now ships three messaging widgets instead of the previous nine domain widgets.
- Cross-app and cross-workspace delivery depends on the keep-alive mounting recorded in [ADR 0025](./0025-keep-open-workbenches-mounted.md).
- This extends ADR 0009, ADR 0020, and ADR 0022 without superseding them.

## References

- [ADR 0008: Share Runtime Singletons Across Remotes](./0008-share-runtime-singletons-across-remotes.md)
- [ADR 0009: Use Typed Widget Contract and Shared State](./0009-use-typed-widget-contract-and-shared-state.md)
- [ADR 0020: Persist Showcase State in a Local Backend](./0020-persist-showcase-state-in-local-backend.md)
- [ADR 0022: Role-Gate Workspace Management and Persist Workspace Metadata](./0022-role-gate-workspace-management-and-persist-workspace-metadata.md)
- [ADR 0025: Keep Open Workbenches Mounted](./0025-keep-open-workbenches-mounted.md)
- [widget-channels.md](../../libs/shared-state/docs/widget-channels.md)
- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- `libs/shared-state/src/lib/widget-channel.model.ts`
- `libs/shared-state/src/lib/widget-channel.service.ts`
- `libs/shared-state/src/lib/widget-channel-client.ts`
- `apps/showcase/src/app/features/workbench/state/app-channel/app-channel.store.ts`
