# ADR 0012: Widget Dialogs

## Status

Accepted

## Scope

- `widget`
- `showcase`
- `interop`
- `shared-state`
- `design-system`
- `widget-kit`

## Context

Widgets need to open another widget in an adjustable, host-owned dialog, for example a grid row that opens a chart with row identifiers.
A widget cannot import a peer widget remote or render a host dialog on its own without coupling deployments and duplicating host shell behavior.
Opening a dialog is a host-level capability, while the selected record or domain payload belongs to widget-to-widget messaging.
The existing `ds-dialog` only provided a fixed modal dialog and a mobile bottom sheet without resizing, maximizing, or a fill layout for embedded widgets.
Persisting dialog-specific state would leak transient instances into per-user workspace state, and reusing a workspace placement identity would conflict with placement ownership and layouts.
Host contract `2.0.0` makes widget remotes content-only; the host owns the widget frame, window chrome, loading and error framing, and frame actions, while widgets receive identity, optional dialog context, and `onAction`.

## Decision

### Host command trigger and target resolution

- Trigger widget dialog opening through `HostCommandService` using `HostCommandType.WidgetDialogOpen` with wire value `widget.openDialog` and payload `HostWidgetDialogOpenPayload`.
- Do not add a new `InteropMessageType`; keep host commands concrete and publish a separate domain interop message when widgets need the selected record.
- Target a widget by its stable `WidgetMetadata.type` value instead of by placement ID or widget instance UUID.
- Resolve the target through `WidgetCatalog` and render it with `RemoteWidget`; never add static widget imports or a central widget list to showcase.
- Require an active workspace; reject payloads without a workspace, missing or disabled catalog entries, or hidden targets with `{ ok: false, reason }`.
- Allow locked targets in read-only dialog presentation because the host renders the window frame variant without workspace management controls.
- Validate payload fields at the host boundary: non-empty `widgetType`, optional `title` bounded to 120 characters, optional flat string `context` with at most 32 entries, non-empty keys up to 64 characters, and values up to 2048 characters, and optional finite positive `size` dimensions. The 2048 character value bound supports URLs and identifiers while keeping payloads bounded and widget-agnostic.
- Keep v1 target selection by widget type only; opening always creates a new transient instance and never reuses or moves a workspace placement.
- Support optional drag-to-move from the host-owned window frame, configurable per opening with `movable`, and optional close confirmation with `confirmClose`.

### Shared dialog context contract

- Add optional `WidgetDialogInputs` with a read-only flat string `context` map and expose it as an optional `WidgetHostInputs.dialog` field.
- Keep `WIDGET_HOST_CONTRACT_VERSION` at `2.0.0` and align `configuration/host/runtime-profile.json`; every widget metadata declares `hostContractRange: "^2.0.0"`.
- Treat `dialog` as optional content context on the content-only host contract and keep widgets usable without dialog context.
- Widgets read only `host().dialog?.context`, treat identifiers as read-only, and render normally in workspace placements, standalone previews, and shared widget components when `dialog` is absent.

### Host-owned dialog runtime and lifecycle

- Add a route-scoped `WidgetDialogStore` that derives the active app and workspace from the active shell tab and `WorkspaceSelectionStore`, validates requests, resolves catalog and access decisions, builds synthetic widget instances, and tracks stacked dialog instances.
- Give dialog instances a synthetic `dialog:<uuid>` widget instance ID and create a temporary `WorkspaceWidget` from catalog metadata; never reuse workspace placement IDs.
- Render each open instance through `WidgetDialogHost` and a per-instance `WidgetDialogWindow` using a headerless `ds-dialog`, the host-owned `WidgetFrame` window variant, and `RemoteWidget` with optional dialog context forwarding.
- Resolve initial dialog size from remembered session size for `(appId, widgetType)`, then payload `size`, then a host default; clamp sizes and let `DsDialog` clamp against the viewport.
- Remember resized dimensions for the shell session only and keep backend dialog size persistence out of v1.
- Open multiple requests as stacked dialogs, close the topmost dialog on Escape through the shared overlay service, and close all dialogs when the active app tab or selected workspace changes.
- Close dialogs on frame close button, backdrop, Escape, or programmatic close, and finalize remaining dialogs when the route is destroyed.
- When `confirmClose` is enabled, require host-owned confirmation for user-initiated close button, Escape, and backdrop dismissal while programmatic closes bypass confirmation.
- Disable dialog movement below `sm`; keep resize and maximize controls hidden on compact bottom sheets.
- On close, let Angular destroy the target component first so chart and grid controllers flush synchronously, then clear `SharedStateService` state and prune persisted widget-state slices through `WidgetStateStore.removeWidget()`.
- Handle content `notify` widget actions in dialogs through `DsSnackbarService`; frame actions are emitted directly by the host-owned frame and are not `WidgetAction` variants.

### Resizable design system dialog

- Extend `DsDialog` with `resizable`, `maximizable`, `frameless`, `movable`, `beforeClose`, `initialWidth`, `initialHeight`, `minWidth`, `minHeight`, `fill`, `maximized`, label inputs, `maximizedChange`, and `resized` output.
- Provide east, south, and corner resize separators with `role="separator"`, accessible names, orientation, minimum, maximum, and current values, pointer capture and pointer event handling, viewport clamping, and arrow-key resizing with `Home` and `End`.
- Keep resize and maximize controls available above `sm`, maximize to the safe viewport area, and remember the restored size.
- Keep the existing bottom-sheet presentation below `sm`, hide resize and maximize controls, ignore explicit dialog dimensions, keep body scrolling, and preserve safe-area behavior.
- Use `fill` for a full-height body layout with zero padding and no body scrolling so an embedded widget fills the dialog body.
- Add `maximize` and `minimize` icons to `@design-system/icons` and cover resizable, maximized, and fill stories in Storybook.
- Keep token-only styling, `DsMediaQueryService` breakpoints, reduced-motion behavior, focus trapping, Escape and backdrop dismissal, scroll locking, and focus restoration unchanged.
- Do not use native CSS `resize`.
- Make `DsDialog` a headerless/frameless overlay window primitive when the host-owned widget window frame supplies the visible title bar and surface; keep dialog movement pointer and keyboard accessible, viewport-clamped, and disabled while compact or maximized.

### Example integration

- Use `grid-demo` as the example opener: clicking a non-action cell outside edit mode executes `HostCommandType.WidgetDialogOpen` to open `chart-demo` with order identifiers.
- Keep `grid-demo` metadata unchanged because host command usage is not declared in `publishes`.
- Use `chart-demo` as the example target: read optional `host().dialog?.context`, label and scope chart presentation, render content normally without context, and keep `hostContractRange: "^2.0.0"`.

## Alternatives considered

- **Add a new `InteropMessageType` for dialog opening** - rejected because opening a host dialog is a host capability, and concrete host commands keep payload validation and navigation rules in the host command layer.
- **Bridge dialog chrome into widget frames** - rejected because the host owns the window, frame actions, loading/error states, and confirmation; rendering the frame from the host avoids a shared-runtime injection bridge and keeps widget remotes content-only.
- **Let a widget import and render the target widget directly or embed an iframe** - rejected because peers cannot be deployed or loaded independently and host shell, focus, and state ownership would split.
- **Target an existing placement or widget instance UUID** - rejected because dialog instances are transient, target widgets may not be placed in the active workspace, and reusing placement IDs would mix dialog state with workspace state.
- **Reuse workspace widget state for dialogs** - rejected because dialog state would leak into persistent placement state after close.
- **Add a generic `InteropMessage` field to the host command payload** - rejected because host commands stay concrete and domain updates belong to separate interop messages.
- **Persist dialog sizes in the backend in v1** - rejected as unnecessary scope when shell-session memory covers the workflow; backend persistence can follow with an explicit preference contract.
- **Use native CSS `resize` or fixed size inputs only** - rejected because native resizing lacks keyboard and accessible separator semantics, maximize, viewport clamping, and mobile bottom-sheet behavior.
- **Keep drag-to-move deferred** - superseded because widget dialogs now use a host-owned window frame; movement is implemented in `DsDialog` with a per-opening `movable` option.
- **Allow dialogs to stay open across tab or workspace switches** - rejected because dialog context and access checks target the active workspace.
- **Always render dialogs as bottom sheets** - rejected because desktop workspace workflows benefit from resizable, maximizable dialog windows.

## Consequences

- Widgets gain a reusable host-owned dialog capability through `HostCommandService` without adding interop message types or peer imports.
- Target widgets receive optional read-only context through `host().dialog` and stay independently deployable and usable without a dialog.
- The 2048 character context value bound lets widgets pass document or website URLs through the generic context map without adding widget-specific dialog fields.
- Host contract `2.0.0` keeps widget remotes content-only while the host owns workspace, window, and preview frames and all frame actions.
- Transient `dialog:<uuid>` instances and state pruning keep workspace widgets, persisted widget state, and placement layouts clean.
- Desktop users can resize and maximize dialogs with pointer and keyboard controls, while phone users keep bottom-sheet behavior without resize or maximize controls.
- Dialog sizing memory is session-only and resets on reload.

## References

- [widget-dialogs.md](../../apps/showcase/docs/widget-dialogs.md)
- [host-commands.md](../../libs/interop/docs/host-commands.md)
- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [widget-metadata.md](../../libs/shared-state/docs/widget-metadata.md)
- [design-system-components-overlays.md](../../libs/design-system/overlays/docs/design-system-components-overlays.md)
- [design-system-icons.md](../../libs/design-system/icons/docs/design-system-icons.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [ADR 0003](./0003-widget-remotes-contract-and-interop.md)
- [ADR 0006](./0006-showcase-shell-workbench-and-mobile.md)
- [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md)
- [host-command.model.ts](../../libs/interop/src/lib/host-command/host-command.model.ts)
- [widget-dialog.store.ts](../../apps/showcase/src/app/features/workbench/state/widget-dialog/widget-dialog.store.ts)
- [dialog.ts](../../libs/design-system/overlays/src/lib/dialog/dialog.ts)
- [widget-dialogs.spec.ts](../../tests/shell/widget-dialogs.spec.ts)
