# Widget Contract

`@shared-state/shared-state` owns the typed contract shared by the showcase host and every widget Module Federation remote.
Its public entry point is [src/index.ts](../src/index.ts), which exports the contracts from [widget-contract.ts](../src/lib/widget-contract.ts) and [widget-metadata.ts](../src/lib/widget-metadata.ts).

## Host inputs

`WidgetHostInputs` is the complete host input contract passed to a remote widget as its single `host` signal input.

- `WidgetChromeInputs` carries `title`, `subtitle`, `icon`, `iconTone`, `badge`, and `badgeVariant` for the widget frame heading, plus `tags`, `cols`, `rows`, and `manageable` for the widget frame toolbar.
- `WidgetInstanceInputs` carries `widgetId` and `workspaceId` so a widget can identify its instance and scope persisted or lifted state.
- `WidgetHostInputs` also carries `appId`, the stable workbench app identity used for app channel routing; `WidgetInstanceInputs` stays unchanged so shared state keys remain `workspaceId::widgetId`.
- `onAction` is a typed callback property on the host object because `NgComponentOutlet` supports input bindings but not output bindings.
- `widgetHostIdentity(host)` in [widget-host-identity.ts](../src/lib/widget-host-identity.ts) derives `appId`, `workspaceId`, and `widgetId` signals from the host input for `SharedStateService.selectWidgetState()` and `injectInterop()`, and its return shape is structurally compatible with `InteropIdentity`.

Every remote widget declares `readonly host = input.required<WidgetHostInputs>()` and reads frame chrome, identity, and `onAction` from `host()`.
The host passes the contract as `{ host: inputs }` through `NgComponentOutlet`.
Widget data and host seed state come from `SharedStateService`, while widget-owned persisted state uses `WidgetStateService` and `PersistedWidgetState<TState>`; see [widget-state.md](./widget-state.md) and [widget-state-persistence.md](./widget-state-persistence.md).
The standalone remote preview in `src/remote/remote-shell.ts` passes one `host` object with `widgetId`, `workspaceId`, and `appId` set to `preview`, the widget's metadata tags and default grid size as frame chrome, explicit `iconTone` and `badgeVariant` defaults, `manageable: false`, and a no-op `onAction`.

## Actions

`WidgetAction` describes an intent a widget sends to the host instead of mutating host-owned state.
The `notify` action carries a message for the host workspace notice.
The `edit` and `remove` actions are emitted by the widget frame toolbar and let the host open the widget editor or remove the widget instance.
`WidgetActionHandler` types the `onAction` callback on the `host` object.

`WorkspaceGrid` maps `edit` and `remove` actions to its `editWidget` and `removeWidget` outputs, which `WorkspacePage` handles with the existing editor and removal flows.
`WorkspacePage` handles `notify` actions by setting the workspace notice.
Widgets send host intents through `host().onAction` and keep local view state, such as form drafts, filters, and temporary status, inside their own signals.
Add new action variants to `WidgetAction` when a widget needs the host to navigate, persist, or perform work outside the widget.

## Interop messaging and host commands

Widget-to-widget pub/sub messaging and widget-to-host command capabilities live in `@interop/interop`.
Message types, payload shapes, channel selections, `InteropService`, `injectInterop`, and `HostCommandService` are documented in the [interop message catalog](../../interop/docs/message-catalog.md), [channels and messaging](../../interop/docs/channels-and-messaging.md), and [host commands](../../interop/docs/host-commands.md).
`WidgetAction` and `onAction` remain the per-widget frame and notice intent path in this library.

## State guidelines

- Put widget contracts, metadata, non-persisted seed state, and generic persisted widget state contracts and services in this library, and keep grid payloads and controllers in `@widget-kit/grid`; put cross-widget messaging or host command contracts and runtime in `@interop/interop`, and add any shared runtime package to `createSharedConfig()` in `tools/module-federation/shared.ts`.
- Keep widget-level catalog metadata values in each remote's `<widget-name>.metadata.ts` file and expose them through `./Metadata`; see [widget-metadata.md](./widget-metadata.md).
- Keep each widget's state interfaces, defaults, and type guards inside that widget remote so widget projects stay decoupled.
- Keep shared widget components in `@widget-kit/<domain>` generic: pass `appId`, `widgetId`, `workspaceId`, or an interop client through inputs from the widget, and do not add widget-specific types, defaults, or state to this library.
- Keep host shell state in `apps/showcase`, feature state in feature services, and transient widget state in the widget component.
- Pass non-persisted host seed state through `SharedStateService` with the typed `WidgetStateSeed<TState>` contract described in [widget-state.md](./widget-state.md), and persist widget-owned state through `WidgetStateService` with widget-owned schemas.
- Pass IDs and read-only context to widgets rather than mutable objects.
- Do not import from `apps/showcase` or another application in a widget remote.
