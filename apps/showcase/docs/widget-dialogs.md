# Widget Dialogs

Showcase lets one widget open another widget in an adjustable, host-owned modal window.
A widget targets another widget by its stable `WidgetMetadata.type` through `HostCommandType.WidgetDialogOpen` (`widget.openDialog`) from `@interop/interop`.
The host resolves the target through `WidgetCatalog` and renders it with `RemoteWidget` inside a host-owned `ds-dialog` and a host-owned window `app-widget-frame`.
The target widget stays decoupled from the opener and receives optional read-only identifiers through `host().dialog.context`.

## Trigger and validation

`ShowcaseHostBridge.execute()` delegates `HostCommandType.WidgetDialogOpen` to the route-scoped [WidgetDialogStore](../src/app/features/workbench/state/widget-dialog/widget-dialog.store.ts).
[ShowcaseHostBridge](../src/app/core/host/showcase-host-bridge.ts) connects the host handler while the shell route is active.
The host validates the payload before changing state:

- `widgetType` is required and non-empty.
- `title` is optional and bounded to 120 characters.
- `context` is an optional flat string map with at most 32 entries, non-empty keys up to 64 characters, and values up to 2048 characters.
- `size` is optional and must contain finite positive `width` and `height`.
- `movable` is optional and must be a boolean; it defaults to `true`.
- `confirmClose` is optional and must be a boolean; it defaults to `false`.
- The active shell tab must resolve to a workspace.

Failures return `{ ok: false, reason }` so the calling widget can surface inline feedback, and no dialog is added.
The shared contract and documentation live in [host-commands.md](../../../libs/interop/docs/host-commands.md).

## Target resolution and access

[WidgetDialogStore](../src/app/features/workbench/state/widget-dialog/widget-dialog.store.ts) resolves `widgetType` with `WidgetCatalog.entryFor()` and rejects missing or disabled entries.
It then checks `AccessService.widgetDecision(activeAppId, activeWorkspaceId, widgetType)`.
Hidden targets return `{ ok: false, reason }`.
Locked targets are allowed in read-only dialog mode because the host renders the window frame without workspace management controls.

Opening a dialog always creates a transient widget instance with a synthetic `dialog:<uuid>` identity.
It does not target, reuse, or move an existing workspace placement UUID, and the target does not need a workspace placement.
The dialog heading uses the payload `title` when present and falls back to the widget metadata name; the same title is rendered by the window frame and used as the dialog accessible name.
`context` is passed unchanged as `WidgetDialogInputs.context` through the optional `host().dialog` field.

## Window frame and lifecycle

[WidgetDialogHost](../src/app/features/workbench/components/widget-dialog/widget-dialog-host.ts) renders one `WidgetDialogWindow` per open instance.
Each window renders a headerless, frameless `ds-dialog` containing `RemoteWidget` with `frameVariant="window"`.
The host-owned window frame provides the title bar, move handle, maximize/restore control, and close control; `ds-dialog` provides positioning, resize handles, backdrop, focus trap, Escape dismissal, and viewport clamping.
The frame renders loading, error, and unavailable states inside the window, so close and maximize controls remain available while a remote loads or fails.

Above `sm`, dialogs are resizable from the east, south, and corner separators with pointer and keyboard input, maximizable to the safe viewport area, and movable by dragging the frame move handle.
Below `sm`, dialogs keep the bottom-sheet presentation, hide resize and maximize controls, ignore explicit dialog dimensions, disable dragging, keep body scrolling, and preserve safe-area behavior.
The [design system dialog documentation](../../../libs/design-system/overlays/docs/design-system-components-overlays-dialogs.md) describes the full `ds-dialog` API.

Initial size resolves in this order:

1. The remembered shell-session size for `(appId, widgetType)`.
2. The payload preferred `size`.
3. The host default size.

Resized sizes are remembered in memory for the shell session and are not persisted to the backend.
Multiple requests open stacked dialogs, and Escape closes the topmost open dialog through the shared overlay service.
Close button, backdrop click, Escape, and programmatic close all remove the instance.
If the active app tab or selected workspace changes, every open dialog closes.

## Close confirmation

When `confirmClose` is `true`, a user-initiated close from the frame close button, Escape, or backdrop opens a host-owned confirmation dialog before closing.
Cancel keeps the dialog open.
The confirmation dialog is a nested `ds-dialog`, so Escape and focus handling apply to the confirmation first.
Programmatic closes from `closeAll()`, active tab or workspace changes, route teardown, and finalization bypass confirmation.

## Widget actions and state cleanup

Remote widgets in dialogs emit only content actions such as `notify`.
`notify` actions show a snackbar through `DsSnackbarService`.
Workspace frame actions are not available in dialogs because the host renders the window frame variant instead of the workspace variant.

Dialog instances are transient.
When a window is destroyed, `WidgetDialogWindow` calls `WidgetDialogStore.finalize()` after the target component has been destroyed by Angular.
Finalization clears `SharedStateService` state for the synthetic instance and prunes persisted slices with `WidgetStateStore.removeWidget({ appId, workspaceId, widgetId })`.
Because the target component's grid and chart controllers flush synchronously on destroy before the prune runs, no dialog widget state remains in `/api/me/widget-state`.
The route-scoped store also finalizes remaining dialogs when the shell route is destroyed.

Widgets read context only from `host().dialog?.context` and render normally when `dialog` is absent.
The shared contract is documented in [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md).

## Example integration

`grid-demo` opens `chart-demo` when a user clicks a non-action cell in the editable or server-paged grid outside edit mode.
It executes:

```ts
this.hostCommands.execute({
    type: HostCommandType.WidgetDialogOpen,
    widgetType: "chart-demo",
    title: `Order ${order.reference}`,
    context: {
        orderId: order.id,
        reference: order.reference,
        instrumentId: order.instrumentId,
        symbol: order.instrumentSymbol,
    },
    size: { width: 760, height: 560 },
    movable: true,
    confirmClose: false,
});
```

Action-column clicks and clicks while editing are ignored so inline editing and action cells keep working.
Failure results surface through `host().onAction({ type: "notify", message: result.reason })`.
`chart-demo` reads `host().dialog?.context` to label and scope its chart presentation and falls back to its normal full dataset when no dialog context is present.

`ai-chat-demo` opens `core-doc-viewer` when a citation source is activated.
It validates that the source URL is `http` or `https` and within the 2048 character context bound, then passes `url`, `title`, and optional `kind` as context.
`core-doc-viewer` renders a PDF or website frame, validates the URL again, and shows empty or invalid states when context is missing or unsafe.

## Mobile behavior

Below `sm`, widget dialogs remain full-width bottom sheets aligned to the bottom of the viewport.
Resize separators, maximize, and move controls are not rendered, explicit widths and heights are ignored, and the close control keeps its touch target size.
Widget dialog mobile coverage lives in [mobile.spec.ts](../../../tests/shell/mobile.spec.ts).

## Tests and related code

Root coverage lives in [widget-dialogs.spec.ts](../../../tests/shell/widget-dialogs.spec.ts) and is registered as the `widget-dialogs` suite in [showcase-examples.json](../../../configuration/projects/showcase-examples.json).
It covers the grid click trigger, heading, context consumption, pointer and keyboard resizing, maximize and restore, movement and disabled movement, close confirmation, close button, Escape, backdrop, focus restoration, stacked dialogs, rejected targets, state pruning, tab and workspace switches, and channel publish and subscribe behavior.
The `__showcase` debug bridge exposes `widgetDialogs: WidgetDialogStore`.

Related code:

- [widget-dialog.model.ts](../src/app/features/workbench/state/widget-dialog/widget-dialog.model.ts) - payload validation and dialog model types.
- [widget-dialog.store.ts](../src/app/features/workbench/state/widget-dialog/widget-dialog.store.ts) - active context, target resolution, sizing memory, action handling, and finalization.
- [widget-dialog-host.ts](../src/app/features/workbench/components/widget-dialog/widget-dialog-host.ts) - renders open dialogs.
- [widget-dialog-window.ts](../src/app/features/workbench/components/widget-dialog/widget-dialog-window.ts) - per-instance window, frame wiring, close confirmation, and remote widget teardown.
- [widget-dialog-close-confirm.ts](../src/app/features/workbench/components/widget-dialog/widget-dialog-close-confirm.ts) - host-owned close confirmation dialog.
- [remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) - host wrapper that renders the shared frame around loaded content and status states.
- [ADR 0012](../../../docs/adr/0012-widget-dialogs.md) - decision record.
- [host-commands.md](./host-commands.md) - showcase host command behavior.
- [state-management.md](./state-management.md) - dialog state ownership and lifetime.
