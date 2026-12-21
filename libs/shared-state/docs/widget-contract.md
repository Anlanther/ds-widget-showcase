# Widget Contract

`@shared-state/shared-state` owns the typed contract shared by the showcase host and every widget Module Federation remote.
Its public entry point is [src/index.ts](../src/index.ts), which exports the contracts from [widget-contract.ts](../src/lib/widget-contract.ts) and [widget-metadata.ts](../src/lib/widget-metadata.ts).

## Host inputs

`WidgetHostInputs` is the complete set of inputs the host passes to a remote widget.

- `WidgetChromeInputs` carries `title`, `subtitle`, `icon`, `iconTone`, `badge`, and `badgeVariant` for the widget frame heading, plus `tags`, `cols`, `rows`, and `manageable` for the widget frame toolbar.
- `WidgetInstanceInputs` carries `widgetId` and `workspaceId` so a widget can identify its instance and scope persisted or lifted state.
- `WidgetHostInputs` also carries `appId`, the stable workbench app identity used for app channel routing; `WidgetInstanceInputs` stays unchanged so shared state keys remain `workspaceId::widgetId`.
- `onAction` is a typed callback input because `NgComponentOutlet` supports input bindings but not output bindings.

Every remote widget declares `appId`, `widgetId`, `workspaceId`, and `onAction` alongside the widget frame chrome inputs.
Widget data and initial state come from `SharedStateService` instead of a `preset` input; see [widget-state.md](./widget-state.md).
The standalone remote preview in `src/remote/remote-shell.ts` passes `widgetId="preview"`, `workspaceId="preview"`, and `appId="preview"` because the context inputs are required, passes the widget's metadata tags and default grid size as frame chrome, and leaves `manageable` false so management actions stay hidden.

## Actions

`WidgetAction` describes an intent a widget sends to the host instead of mutating host-owned state.
The `notify` action carries a message for the host workspace notice.
The `edit` and `remove` actions are emitted by the widget frame toolbar and let the host open the widget editor or remove the widget instance.
`WidgetActionHandler` types the `onAction` callback input.

`WorkspaceGrid` maps `edit` and `remove` actions to its `editWidget` and `removeWidget` outputs, which `WorkspacePage` handles with the existing editor and removal flows.
`WorkspacePage` handles `notify` actions by setting the workspace notice.
Widgets keep local view state, such as form drafts, filters, and temporary status, inside their own signals.
Add new action variants to `WidgetAction` when a widget needs the host to navigate, persist, or perform work outside the widget.

## Interop messaging and host commands

Widget-to-widget pub/sub messaging and widget-to-host command capabilities live in `@interop/interop`.
Message types, payload shapes, channel selections, `InteropService`, `injectInterop`, and `HostCommandService` are documented in the [interop message catalog](../../interop/docs/message-catalog.md), [channels and messaging](../../interop/docs/channels-and-messaging.md), and [host commands](../../interop/docs/host-commands.md).
`WidgetAction` and `onAction` remain the per-widget frame and notice intent path in this library.

## State guidelines

- Put widget contract, metadata, shared widget state, and grid state contracts in this library, and cross-widget messaging or host command contracts and runtime in `@interop/interop`; add any shared runtime package to `createSharedConfig()` in `tools/module-federation/shared.ts`.
- Keep widget-level catalog metadata values in each remote's `<widget-name>.metadata.ts` file and expose them through `./Metadata`; see [widget-metadata.md](./widget-metadata.md).
- Keep each widget's state interfaces, defaults, and type guards inside that widget remote so widget projects stay decoupled.
- Keep shared widget components in `@widget-kit/<domain>` generic: pass `appId`, `widgetId`, `workspaceId`, or an interop client through inputs from the widget, and do not add widget-specific types, defaults, or state to this library.
- Keep host shell state in `apps/showcase`, feature state in feature services, and transient widget state in the widget component.
- Pass widget state through `SharedStateService` with the typed `WidgetStateSnapshot<TState>` contract described in [widget-state.md](./widget-state.md).
- Pass IDs and read-only context to widgets rather than mutable objects.
- Do not import from `apps/showcase` or another application in a widget remote.
